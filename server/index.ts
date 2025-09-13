import express, { type Request, Response, NextFunction } from "express";
import { createServer } from "http";
import routes from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import dataSourcesService from "./data-sources";
import MaritimeWebSocketService from "./websocket";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Register API routes
  app.use(routes);
  
  const server = createServer(app);

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    if (res.headersSent) {
      return;
    }

    res.status(status).json({ 
      success: false, 
      error: message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
    
    // Log error instead of throwing
    console.error('API Error:', err);
  });

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  // Initialize WebSocket service
  const wsService = new MaritimeWebSocketService(server);

  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, async () => {
    log(`serving on port ${port}`);
    log('Maritime WebSocket service available at /ws');
    
    // Initialize maritime data simulation if enabled
    const enableSimulation = process.env.ENABLE_SIMULATION !== 'false'; // Default to enabled
    if (enableSimulation) {
      try {
        log('Initializing maritime data simulation...');
        await dataSourcesService.initializeSampleVessels();
        
        // Connect data sources service to WebSocket for broadcasts
        dataSourcesService.setWebSocketService(wsService);
        await dataSourcesService.startRealTimeSimulation();
        log('Maritime data simulation initialized successfully');
      } catch (error) {
        console.error('Failed to initialize maritime simulation:', error);
      }
    } else {
      log('Maritime data simulation disabled by ENABLE_SIMULATION environment variable');
    }
  });
})();
