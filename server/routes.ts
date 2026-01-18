import { Router } from "express";
import { storage } from "./storage";
import { insertVesselSchema, insertAiInsightSchema, insertSystemAlertSchema } from "@shared/schema";

const router = Router();

router.get("/api/vessels", async (_req, res) => {
  const vessels = await storage.getAllVessels();
  res.json(vessels);
});

router.get("/api/ai/insights", async (_req, res) => {
  const insights = await storage.getAiInsights();
  res.json(insights);
});

router.get("/api/alerts", async (_req, res) => {
  const alerts = await storage.getAlerts();
  res.json(alerts);
});

// Mock health check for free tier monitoring
router.get("/api/health", (_req, res) => {
  res.json({ status: "operational", timestamp: new Date().toISOString() });
});

export default router;
