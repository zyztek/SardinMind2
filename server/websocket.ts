import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { parse as parseUrl } from 'url';
import storage from './storage';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  username?: string;
  isAlive?: boolean;
  subscriptions?: Set<string>;
}

interface WebSocketMessage {
  type: 'subscribe' | 'unsubscribe' | 'vessel-update' | 'alert' | 'telemetry-update' | 'weather-update' | 'ai-insight';
  channel?: string;
  vesselId?: string;
  data?: any;
}

interface BroadcastData {
  type: string;
  channel?: string;
  data: any;
  vesselId?: string;
  userId?: string;
}

class MaritimeWebSocketService {
  private wss: WebSocketServer;
  private heartbeatInterval: NodeJS.Timeout | undefined;
  private clients: Set<AuthenticatedWebSocket> = new Set();

  constructor(server: Server) {
    // Validate required environment variables at startup
    if (!process.env.SESSION_SECRET) {
      throw new Error('SECURITY ERROR: SESSION_SECRET environment variable must be set for WebSocket authentication');
    }

    this.wss = new WebSocketServer({ 
      server,
      path: '/ws',
      verifyClient: this.verifyClient.bind(this)
    });

    this.setupWebSocketServer();
    this.startHeartbeat();
  }

  private verifyClient(info: any): boolean {
    try {
      // Require SESSION_SECRET environment variable
      const secret = process.env.SESSION_SECRET;
      if (!secret) {
        console.error('SECURITY ERROR: SESSION_SECRET environment variable not set');
        return false;
      }

      const url = parseUrl(info.req.url, true);
      const token = url.query.token as string;
      
      // JWT token is mandatory - reject any connection without valid token
      if (!token) {
        console.log('WebSocket connection rejected: No authentication token provided');
        return false;
      }

      // Strictly verify JWT token with security constraints - any failure rejects connection
      jwt.verify(token, secret, {
        algorithms: ['HS256'],
        issuer: 'sardin-sea-mind',
        audience: 'maritime-intelligence',
        clockTolerance: 10 // Allow 10 second clock skew
      });
      return true;
    } catch (error) {
      console.log('WebSocket connection rejected: Invalid or malformed authentication token', error);
      return false;
    }
  }

  private setupWebSocketServer(): void {
    this.wss.on('connection', async (ws: AuthenticatedWebSocket, request) => {
      try {
        // Require SESSION_SECRET environment variable
        const secret = process.env.SESSION_SECRET;
        if (!secret) {
          console.error('SECURITY ERROR: SESSION_SECRET environment variable not set');
          ws.close(1011, 'Server configuration error');
          return;
        }

        // Extract and verify token (should be guaranteed valid by verifyClient)
        const url = parseUrl(request.url || '', true);
        const token = url.query.token as string;
        
        // Double-check token exists and is valid (defense in depth)
        if (!token) {
          console.error('SECURITY ERROR: Connection established without token - this should not happen');
          ws.close(1008, 'Authentication required');
          return;
        }

        let decoded: any;
        try {
          decoded = jwt.verify(token, secret, {
            algorithms: ['HS256'],
            issuer: 'sardin-sea-mind',
            audience: 'maritime-intelligence',
            clockTolerance: 10 // Allow 10 second clock skew
          });
        } catch (error) {
          console.error('SECURITY ERROR: Invalid token in connection handler:', error);
          ws.close(1008, 'Invalid authentication token');
          return;
        }

        // Validate required user information in JWT payload
        if (!decoded.userId || !decoded.username) {
          console.error('SECURITY ERROR: JWT token missing required user information');
          ws.close(1008, 'Invalid user credentials');
          return;
        }

        ws.userId = decoded.userId;
        ws.username = decoded.username;
        ws.isAlive = true;
        ws.subscriptions = new Set();
        this.clients.add(ws);

        console.log(`WebSocket connected: User ${ws.username} (${ws.userId})`);

        // Send welcome message
        this.sendMessage(ws, {
          type: 'connection',
          data: { 
            message: 'Connected to Sardin Sea Mind maritime intelligence',
            userId: ws.userId,
            timestamp: new Date().toISOString()
          }
        });

        // Handle messages
        ws.on('message', (data: Buffer) => {
          this.handleMessage(ws, data);
        });

        // Handle pong responses
        ws.on('pong', () => {
          ws.isAlive = true;
        });

        // Handle connection close
        ws.on('close', (code, reason) => {
          console.log(`WebSocket disconnected: User ${ws.username} (Code: ${code}, Reason: ${reason})`);
          this.clients.delete(ws);
        });

        // Handle errors
        ws.on('error', (error) => {
          console.error(`WebSocket error for user ${ws.username}:`, error);
          this.clients.delete(ws);
          // Ensure connection is properly closed on error
          if (ws.readyState === WebSocket.OPEN) {
            ws.close(1011, 'Connection error');
          }
        });

      } catch (error) {
        console.error('WebSocket connection setup error:', error);
        // Ensure cleanup on any connection setup failure
        this.clients.delete(ws);
        ws.close(1011, 'Connection setup failed');
      }
    });

    console.log('Maritime WebSocket server initialized on /ws');
  }

  private handleMessage(ws: AuthenticatedWebSocket, data: Buffer): void {
    try {
      // Validate authenticated connection before processing any messages
      if (!ws.userId || !ws.username) {
        console.error('SECURITY ERROR: Received message from unauthenticated connection');
        ws.close(1008, 'Authentication required');
        this.clients.delete(ws);
        return;
      }

      const message: WebSocketMessage = JSON.parse(data.toString());
      
      switch (message.type) {
        case 'subscribe':
          this.handleSubscription(ws, message);
          break;
        case 'unsubscribe':
          this.handleUnsubscription(ws, message);
          break;
        default:
          console.log(`Unknown WebSocket message type from user ${ws.username}: ${message.type}`);
          this.sendError(ws, 'Unsupported message type');
      }
    } catch (error) {
      console.error(`Error handling WebSocket message from user ${ws.username}:`, error);
      this.sendError(ws, 'Invalid message format');
    }
  }

  private handleSubscription(ws: AuthenticatedWebSocket, message: WebSocketMessage): void {
    const channel = message.channel;
    if (!channel) {
      this.sendError(ws, 'Channel is required for subscription');
      return;
    }

    ws.subscriptions?.add(channel);
    
    this.sendMessage(ws, {
      type: 'subscription-confirmed',
      data: { channel, message: `Subscribed to ${channel}` }
    });

    console.log(`User ${ws.username} subscribed to ${channel}`);

    // Send initial data for the channel
    this.sendInitialChannelData(ws, channel, message.vesselId);
  }

  private handleUnsubscription(ws: AuthenticatedWebSocket, message: WebSocketMessage): void {
    const channel = message.channel;
    if (!channel) {
      this.sendError(ws, 'Channel is required for unsubscription');
      return;
    }

    ws.subscriptions?.delete(channel);
    
    this.sendMessage(ws, {
      type: 'unsubscription-confirmed',
      data: { channel, message: `Unsubscribed from ${channel}` }
    });

    console.log(`User ${ws.username} unsubscribed from ${channel}`);
  }

  private async sendInitialChannelData(ws: AuthenticatedWebSocket, channel: string, vesselId?: string): Promise<void> {
    try {
      switch (channel) {
        case 'vessel-positions':
          if (vesselId) {
            const positions = await storage.getVesselPositionHistory(vesselId, 10);
            this.sendMessage(ws, {
              type: 'initial-data',
              data: { channel, vesselId, positions }
            });
          } else {
            // Send all active vessels - simplified for now
            const vessels = await storage.getAllVessels();
            for (const vessel of vessels) {
              const positions = await storage.getVesselPositionHistory(vessel.id, 1);
              if (positions.length > 0) {
                this.sendMessage(ws, {
                  type: 'vessel-update',
                  data: { vesselId: vessel.id, position: positions[0] }
                });
              }
            }
          }
          break;

        case 'vessel-telemetry':
          if (vesselId) {
            const telemetry = await storage.getVesselTelemetryHistory(vesselId, 10);
            this.sendMessage(ws, {
              type: 'initial-data',
              data: { channel, vesselId, telemetry }
            });
          }
          break;

        case 'alerts':
          const alerts = await storage.getUnacknowledgedAlerts();
          this.sendMessage(ws, {
            type: 'initial-data',
            data: { channel, alerts }
          });
          break;

        case 'weather':
          // Weather updates are broadcast globally
          break;

        case 'ai-insights':
          const insights = await storage.getActiveAiInsights();
          this.sendMessage(ws, {
            type: 'initial-data',
            data: { channel, insights }
          });
          break;
      }
    } catch (error) {
      console.error(`Error sending initial data for channel ${channel}:`, error);
    }
  }

  private sendMessage(ws: AuthenticatedWebSocket, message: any): void {
    try {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          ...message,
          timestamp: new Date().toISOString()
        }));
      }
    } catch (error) {
      console.error('Error sending WebSocket message:', error);
      // Remove client if send fails to prevent memory leaks
      this.clients.delete(ws);
    }
  }

  private sendError(ws: AuthenticatedWebSocket, error: string): void {
    this.sendMessage(ws, {
      type: 'error',
      data: { error }
    });
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.clients.forEach((ws) => {
        if (ws.isAlive === false) {
          console.log(`Terminating unresponsive WebSocket connection: ${ws.username}`);
          this.clients.delete(ws);
          return ws.terminate();
        }

        ws.isAlive = false;
        ws.ping();
      });
    }, 30000); // Check every 30 seconds
  }

  // Public methods for broadcasting data

  public broadcastVesselUpdate(vesselId: string, positionData: any): void {
    this.broadcast({
      type: 'vessel-update',
      channel: 'vessel-positions',
      vesselId,
      data: positionData
    });
  }

  public broadcastTelemetryUpdate(vesselId: string, telemetryData: any): void {
    this.broadcast({
      type: 'telemetry-update',
      channel: 'vessel-telemetry',
      vesselId,
      data: telemetryData
    });
  }

  public broadcastWeatherUpdate(weatherData: any): void {
    this.broadcast({
      type: 'weather-update',
      channel: 'weather',
      data: weatherData
    });
  }

  public broadcastAlert(alert: any, userId?: string): void {
    this.broadcast({
      type: 'alert',
      channel: 'alerts',
      data: alert,
      userId
    });
  }

  public broadcastAiInsight(insight: any, userId?: string): void {
    this.broadcast({
      type: 'ai-insight',
      channel: 'ai-insights',
      data: insight,
      userId
    });
  }

  private broadcast(broadcastData: BroadcastData): void {
    const { type, channel, data, vesselId, userId } = broadcastData;
    
    this.clients.forEach((ws) => {
      try {
        // Check if client is subscribed to this channel
        if (channel && !ws.subscriptions?.has(channel)) {
          return;
        }

        // Check if this is a user-specific broadcast
        if (userId && ws.userId !== userId) {
          return;
        }

        // For vessel-specific updates, check if user has access to this vessel
        if (vesselId && (channel === 'vessel-positions' || channel === 'vessel-telemetry')) {
          // TODO: Implement proper vessel access control based on user permissions
          // For now, we'll broadcast to all subscribed users
          // This should query user's vessel access permissions from storage
        }

        this.sendMessage(ws, {
          type,
          channel,
          data,
          vesselId
        });
      } catch (error) {
        console.error('Error broadcasting to client:', error);
      }
    });

    console.log(`Broadcasted ${type} to ${this.clients.size} clients`);
  }

  public getConnectedClientsCount(): number {
    return this.clients.size;
  }

  public getClientSubscriptions(): Map<string, string[]> {
    const subscriptions = new Map<string, string[]>();
    this.clients.forEach((ws) => {
      if (ws.username && ws.subscriptions) {
        subscriptions.set(ws.username, Array.from(ws.subscriptions));
      }
    });
    return subscriptions;
  }

  public shutdown(): void {
    console.log('Shutting down Maritime WebSocket service...');
    
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    this.clients.forEach((ws) => {
      ws.close(1001, 'Server shutting down');
    });

    this.wss.close(() => {
      console.log('Maritime WebSocket server closed');
    });
  }
}

export default MaritimeWebSocketService;