import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import jwt from "jsonwebtoken";
import storage from "./storage";
import aiService from "./ai-service";
import dataSourcesService from "./data-sources";
import { 
  insertUserSchema,
  insertVesselSchema,
  insertVesselPositionSchema,
  insertVesselTelemetrySchema,
  insertRouteSchema,
  insertWeatherDataSchema,
  insertAiInsightSchema,
  insertSystemAlertSchema,
  insertFishingActivitySchema
} from "@shared/schema";

const router = Router();

// Utility function for handling async routes
const asyncHandler = (fn: Function) => (req: any, res: any, next: any) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Validation middleware
const validate = (schema: z.ZodSchema) => (req: any, res: any, next: any) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (error) {
    res.status(400).json({ 
      success: false,
      error: "Validation failed",
      details: error instanceof z.ZodError ? error.errors : error
    });
  }
};

// Authentication middleware
const authenticate = (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Missing or invalid authentication token'
      });
    }
    
    const token = authHeader.split(' ')[1];
    const secret = process.env.SESSION_SECRET;
    if (!secret) {
      console.error('SECURITY ERROR: SESSION_SECRET environment variable not set');
      return res.status(500).json({
        success: false,
        error: 'Server configuration error'
      });
    }
    
    // Verify JWT token with strict security constraints
    const decoded = jwt.verify(token, secret, {
      algorithms: ['HS256'],
      issuer: 'sardin-sea-mind',
      audience: 'maritime-intelligence',
      clockTolerance: 10 // Allow 10 second clock skew
    }) as any;
    
    // Validate required claims
    if (!decoded.userId || !decoded.username) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token claims'
      });
    }
    
    req.userId = decoded.userId;
    req.username = decoded.username;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        error: 'Invalid authentication token',
        message: error.message
      });
    }
    
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

// Remove password from user responses
const sanitizeUser = (user: any) => {
  const { password, ...sanitizedUser } = user;
  return sanitizedUser;
};

// ===== AUTHENTICATION =====
router.post("/api/auth/login", validate(z.object({
  username: z.string(),
  password: z.string()
})), asyncHandler(async (req: any, res: any) => {
  const { username, password } = req.body;
  
  const user = await storage.authenticateUser(username, password);
  if (!user) {
    return res.status(401).json({ 
      success: false, 
      error: "Invalid credentials" 
    });
  }
  
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    console.error('SECURITY ERROR: SESSION_SECRET environment variable not set');
    return res.status(500).json({
      success: false,
      error: 'Server configuration error'
    });
  }
  
  // Generate proper JWT token with expiry and user claims (compatible with WebSocket)
  const tokenPayload = {
    userId: user.id,
    username: user.username,
    role: user.role || 'user',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  };
  
  const token = jwt.sign(tokenPayload, secret, {
    algorithm: 'HS256',
    issuer: 'sardin-sea-mind',
    audience: 'maritime-intelligence'
  });
  
  res.json({ 
    success: true, 
    data: { 
      token, 
      user: sanitizeUser(user),
      expiresIn: '24h'
    } 
  });
}));

// Token refresh endpoint
router.post("/api/auth/refresh", authenticate, asyncHandler(async (req: any, res: any) => {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    console.error('SECURITY ERROR: SESSION_SECRET environment variable not set');
    return res.status(500).json({
      success: false,
      error: 'Server configuration error'
    });
  }

  // Get user info from authenticated request
  const user = await storage.getUserById(req.userId);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'User not found'
    });
  }

  // Generate new JWT token with fresh expiry
  const tokenPayload = {
    userId: user.id,
    username: user.username,
    role: user.role || 'user',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  };

  const token = jwt.sign(tokenPayload, secret, {
    algorithm: 'HS256',
    issuer: 'sardin-sea-mind',
    audience: 'maritime-intelligence'
  });

  res.json({
    success: true,
    data: {
      token,
      user: sanitizeUser(user),
      expiresIn: '24h'
    }
  });
}));

// Token validation endpoint
router.get("/api/auth/validate", authenticate, asyncHandler(async (req: any, res: any) => {
  const user = await storage.getUserById(req.userId);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'User not found'
    });
  }

  res.json({
    success: true,
    data: {
      valid: true,
      user: sanitizeUser(user),
      username: req.username
    }
  });
}));

// ===== USER MANAGEMENT =====
router.post("/api/users", validate(insertUserSchema), asyncHandler(async (req: any, res: any) => {
  const user = await storage.createUser(req.body);
  res.json({ success: true, data: sanitizeUser(user) });
}));

router.get("/api/users/:id", authenticate, asyncHandler(async (req: any, res: any) => {
  const user = await storage.getUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ 
      success: false, 
      error: "User not found" 
    });
  }
  res.json({ success: true, data: sanitizeUser(user) });
}));

// ===== VESSEL MANAGEMENT =====
router.get("/api/vessels", authenticate, asyncHandler(async (req: any, res: any) => {
  const vessels = await storage.getAllVessels();
  res.json({ success: true, data: vessels });
}));

router.post("/api/vessels", authenticate, validate(insertVesselSchema), asyncHandler(async (req: any, res: any) => {
  const vessel = await storage.createVessel(req.body);
  res.json({ success: true, data: vessel });
}));

router.get("/api/vessels/:id", authenticate, asyncHandler(async (req: any, res: any) => {
  const vessel = await storage.getVesselById(req.params.id);
  if (!vessel) {
    return res.status(404).json({ 
      success: false, 
      error: "Vessel not found" 
    });
  }
  res.json({ success: true, data: vessel });
}));

router.patch("/api/vessels/:id", authenticate, asyncHandler(async (req: any, res: any) => {
  const vessel = await storage.updateVessel(req.params.id, req.body);
  if (!vessel) {
    return res.status(404).json({ 
      success: false, 
      error: "Vessel not found" 
    });
  }
  res.json({ success: true, data: vessel });
}));

// ===== VESSEL POSITIONS & TRACKING =====
router.post("/api/vessels/:id/position", authenticate, validate(insertVesselPositionSchema.omit({ vesselId: true })), asyncHandler(async (req: any, res: any) => {
  const position = await storage.addVesselPosition({
    ...req.body,
    vesselId: req.params.id
  });
  res.json({ success: true, data: position });
}));

router.get("/api/vessels/:id/position/latest", authenticate, asyncHandler(async (req: any, res: any) => {
  const position = await storage.getLatestVesselPosition(req.params.id);
  if (!position) {
    return res.status(404).json({ 
      success: false, 
      error: "No position data found" 
    });
  }
  res.json({ success: true, data: position });
}));

router.get("/api/vessels/:id/position/history", authenticate, asyncHandler(async (req: any, res: any) => {
  const hours = parseInt(req.query.hours as string) || 24;
  const positions = await storage.getVesselPositionHistory(req.params.id, hours);
  res.json({ success: true, data: positions });
}));

// ===== VESSEL TELEMETRY =====
router.post("/api/vessels/:id/telemetry", authenticate, validate(insertVesselTelemetrySchema.omit({ vesselId: true })), asyncHandler(async (req: any, res: any) => {
  const telemetry = await storage.addVesselTelemetry({
    ...req.body,
    vesselId: req.params.id
  });
  res.json({ success: true, data: telemetry });
}));

router.get("/api/vessels/:id/telemetry/latest", authenticate, asyncHandler(async (req: any, res: any) => {
  const telemetry = await storage.getLatestVesselTelemetry(req.params.id);
  if (!telemetry) {
    return res.status(404).json({ 
      success: false, 
      error: "No telemetry data found" 
    });
  }
  res.json({ success: true, data: telemetry });
}));

router.get("/api/vessels/:id/telemetry/history", authenticate, asyncHandler(async (req: any, res: any) => {
  const hours = parseInt(req.query.hours as string) || 24;
  const telemetry = await storage.getVesselTelemetryHistory(req.params.id, hours);
  res.json({ success: true, data: telemetry });
}));

// ===== ROUTES & NAVIGATION =====
router.post("/api/vessels/:id/routes", authenticate, validate(insertRouteSchema.omit({ vesselId: true })), asyncHandler(async (req: any, res: any) => {
  const route = await storage.createRoute({
    ...req.body,
    vesselId: req.params.id
  });
  res.json({ success: true, data: route });
}));

router.get("/api/vessels/:id/routes", authenticate, asyncHandler(async (req: any, res: any) => {
  const routes = await storage.getVesselRoutes(req.params.id);
  res.json({ success: true, data: routes });
}));

router.get("/api/vessels/:id/routes/active", authenticate, asyncHandler(async (req: any, res: any) => {
  const route = await storage.getActiveRoute(req.params.id);
  if (!route) {
    return res.status(404).json({ 
      success: false, 
      error: "No active route found" 
    });
  }
  res.json({ success: true, data: route });
}));

router.patch("/api/routes/:id/status", authenticate, asyncHandler(async (req: any, res: any) => {
  const { status } = req.body;
  if (!["planned", "active", "completed", "cancelled"].includes(status)) {
    return res.status(400).json({ 
      success: false, 
      error: "Invalid route status" 
    });
  }
  const route = await storage.updateRouteStatus(req.params.id, status);
  if (!route) {
    return res.status(404).json({ 
      success: false, 
      error: "Route not found" 
    });
  }
  res.json({ success: true, data: route });
}));

// ===== WEATHER DATA =====
router.post("/api/weather", authenticate, validate(insertWeatherDataSchema), asyncHandler(async (req: any, res: any) => {
  const weather = await storage.addWeatherData(req.body);
  res.json({ success: true, data: weather });
}));

router.get("/api/weather", authenticate, asyncHandler(async (req: any, res: any) => {
  const lat = parseFloat(req.query.lat as string);
  const lng = parseFloat(req.query.lng as string);
  const radius = parseInt(req.query.radius as string) || 50;
  
  if (isNaN(lat) || isNaN(lng)) {
    return res.status(400).json({ 
      success: false, 
      error: "Valid latitude and longitude required" 
    });
  }
  
  const weather = await storage.getWeatherAtLocation(lat, lng, radius);
  res.json({ success: true, data: weather });
}));

// ===== AI INSIGHTS =====
router.post("/api/ai/insights", authenticate, validate(insertAiInsightSchema), asyncHandler(async (req: any, res: any) => {
  const insight = await storage.createAiInsight(req.body);
  res.json({ success: true, data: insight });
}));

router.get("/api/ai/insights", authenticate, asyncHandler(async (req: any, res: any) => {
  const vesselId = req.query.vesselId as string;
  const insights = await storage.getActiveAiInsights(vesselId);
  res.json({ success: true, data: insights });
}));

router.patch("/api/ai/insights/:id/status", authenticate, asyncHandler(async (req: any, res: any) => {
  const { status } = req.body;
  if (!["active", "dismissed", "acted_upon"].includes(status)) {
    return res.status(400).json({ 
      success: false, 
      error: "Invalid insight status" 
    });
  }
  const insight = await storage.updateAiInsightStatus(req.params.id, status);
  if (!insight) {
    return res.status(404).json({ 
      success: false, 
      error: "Insight not found" 
    });
  }
  res.json({ success: true, data: insight });
}));

// ===== SYSTEM ALERTS =====
router.post("/api/alerts", authenticate, validate(insertSystemAlertSchema), asyncHandler(async (req: any, res: any) => {
  const alert = await storage.createSystemAlert(req.body);
  res.json({ success: true, data: alert });
}));

router.get("/api/alerts", authenticate, asyncHandler(async (req: any, res: any) => {
  const vesselId = req.query.vesselId as string;
  const alerts = await storage.getUnacknowledgedAlerts(vesselId);
  res.json({ success: true, data: alerts });
}));

router.patch("/api/alerts/:id/acknowledge", authenticate, asyncHandler(async (req: any, res: any) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ 
      success: false, 
      error: "User ID required" 
    });
  }
  const alert = await storage.acknowledgeAlert(req.params.id, userId);
  if (!alert) {
    return res.status(404).json({ 
      success: false, 
      error: "Alert not found" 
    });
  }
  res.json({ success: true, data: alert });
}));

// ===== FISHING ACTIVITIES =====
router.post("/api/vessels/:id/fishing", authenticate, validate(insertFishingActivitySchema.omit({ vesselId: true })), asyncHandler(async (req: any, res: any) => {
  const activity = await storage.createFishingActivity({
    ...req.body,
    vesselId: req.params.id
  });
  res.json({ success: true, data: activity });
}));

router.get("/api/vessels/:id/fishing", authenticate, asyncHandler(async (req: any, res: any) => {
  const days = parseInt(req.query.days as string) || 30;
  const activities = await storage.getVesselFishingActivities(req.params.id, days);
  res.json({ success: true, data: activities });
}));

router.get("/api/vessels/:id/fishing/stats", authenticate, asyncHandler(async (req: any, res: any) => {
  const days = parseInt(req.query.days as string) || 30;
  const stats = await storage.getFishingStatsBySpecies(req.params.id, days);
  res.json({ success: true, data: stats });
}));

// ===== DASHBOARD OVERVIEW =====
router.get("/api/dashboard/:vesselId", authenticate, asyncHandler(async (req: any, res: any) => {
  const vesselId = req.params.vesselId;
  
  try {
    // Fetch all dashboard data in parallel
    const [
      vessel,
      position,
      telemetry,
      activeRoute,
      aiInsights,
      alerts
    ] = await Promise.all([
      storage.getVesselById(vesselId),
      storage.getLatestVesselPosition(vesselId),
      storage.getLatestVesselTelemetry(vesselId),
      storage.getActiveRoute(vesselId),
      storage.getActiveAiInsights(vesselId),
      storage.getUnacknowledgedAlerts(vesselId)
    ]);

    if (!vessel) {
      return res.status(404).json({ 
        success: false, 
        error: "Vessel not found" 
      });
    }

    res.json({
      success: true,
      data: {
        vessel,
        position,
        telemetry,
        activeRoute,
        aiInsights,
        alerts
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to fetch dashboard data" 
    });
  }
}));

// ===== AI SERVICE STATUS =====
router.get("/api/ai/status", asyncHandler(async (req: any, res: any) => {
  const status = aiService.getServiceStatus();
  res.json({ success: true, data: status });
}));

// ===== AI MARITIME INTELLIGENCE =====
router.get("/api/ai/fishing-analysis/:vesselId", authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const analysis = await aiService.generateFishingZoneAnalysis(req.params.vesselId);
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "AI analysis failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.get("/api/ai/weather-analysis/:vesselId", authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const analysis = await aiService.generateWeatherAnalysis(req.params.vesselId);
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Weather analysis failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.get("/api/ai/fuel-optimization/:vesselId", authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const analysis = await aiService.generateFuelOptimization(req.params.vesselId);
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Fuel optimization failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.get("/api/ai/maritime-intelligence/:vesselId", authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const intelligence = await aiService.generateMaritimeIntelligence(req.params.vesselId);
    res.json({ success: true, data: intelligence });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Maritime intelligence failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.get("/api/ai/validate", asyncHandler(async (req: any, res: any) => {
  try {
    const operational = await aiService.validateService();
    const status = aiService.getServiceStatus();
    res.json({ 
      success: true, 
      operational, 
      ...status
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "AI validation failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

// ===== REAL DATA SOURCES =====
router.get("/api/data-sources/weather", asyncHandler(async (req: any, res: any) => {
  const lat = parseFloat(req.query.lat as string);
  const lng = parseFloat(req.query.lng as string);
  
  if (isNaN(lat) || isNaN(lng)) {
    return res.status(400).json({ 
      success: false, 
      error: "Valid latitude and longitude required" 
    });
  }
  
  try {
    const weatherData = await dataSourcesService.fetchWeatherData(lat, lng);
    res.json({ success: true, data: weatherData });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Weather data fetch failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.post("/api/data-sources/vessel-position/:vesselId", authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const positionData = await dataSourcesService.fetchVesselPositions(req.params.vesselId);
    res.json({ success: true, data: positionData });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Vessel position update failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.post("/api/data-sources/vessel-telemetry/:vesselId", authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    const telemetryData = await dataSourcesService.generateVesselTelemetry(req.params.vesselId);
    res.json({ success: true, data: telemetryData });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Vessel telemetry update failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.post("/api/data-sources/initialize-sample-data", authenticate, asyncHandler(async (req: any, res: any) => {
  try {
    await dataSourcesService.initializeSampleVessels();
    res.json({ success: true, message: "Sample vessels initialized" });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Sample data initialization failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

router.get("/api/data-sources/validate", asyncHandler(async (req: any, res: any) => {
  try {
    const status = await dataSourcesService.validateDataSources();
    res.json({ success: true, data: status });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Data sources validation failed", 
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
}));

// ===== HEALTH CHECK =====
router.get("/api/health", (req, res) => {
  res.json({ 
    success: true, 
    message: "Sardin Sea Mind API is running",
    timestamp: new Date().toISOString()
  });
});

export default router;