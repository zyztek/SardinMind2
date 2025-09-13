import { sql } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  serial, 
  timestamp, 
  decimal, 
  integer, 
  boolean, 
  json
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").default("operator").notNull(), // operator, captain, admin
  vesselId: varchar("vessel_id"), // Link user to specific vessel
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Vessels table for fleet management
export const vessels = pgTable("vessels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // fishing, cargo, patrol, research
  imo: text("imo").unique(), // International Maritime Organization number
  callSign: text("call_sign"),
  length: decimal("length", { precision: 6, scale: 2 }),
  beam: decimal("beam", { precision: 6, scale: 2 }),
  draft: decimal("draft", { precision: 6, scale: 2 }),
  grossTonnage: integer("gross_tonnage"),
  maxSpeed: decimal("max_speed", { precision: 4, scale: 1 }),
  status: text("status").default("active").notNull(), // active, maintenance, decommissioned
  homePort: text("home_port"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Real-time vessel positions and telemetry
export const vesselPositions = pgTable("vessel_positions", {
  id: serial("id").primaryKey(),
  vesselId: varchar("vessel_id").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  heading: decimal("heading", { precision: 5, scale: 2 }), // 0-360 degrees
  speed: decimal("speed", { precision: 4, scale: 1 }), // knots
  course: decimal("course", { precision: 5, scale: 2 }), // course over ground
  altitude: decimal("altitude", { precision: 6, scale: 2 }), // meters above sea level
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Engine and system telemetry
export const vesselTelemetry = pgTable("vessel_telemetry", {
  id: serial("id").primaryKey(),
  vesselId: varchar("vessel_id").notNull(),
  engineRpm: integer("engine_rpm"),
  engineTemp: decimal("engine_temp", { precision: 5, scale: 2 }),
  fuelLevel: decimal("fuel_level", { precision: 5, scale: 2 }), // percentage
  batteryVoltage: decimal("battery_voltage", { precision: 4, scale: 2 }),
  waterTemp: decimal("water_temp", { precision: 5, scale: 2 }),
  windSpeed: decimal("wind_speed", { precision: 4, scale: 1 }),
  windDirection: decimal("wind_direction", { precision: 5, scale: 2 }),
  waveHeight: decimal("wave_height", { precision: 4, scale: 2 }),
  barometricPressure: decimal("barometric_pressure", { precision: 6, scale: 2 }),
  humidity: decimal("humidity", { precision: 5, scale: 2 }),
  visibility: decimal("visibility", { precision: 4, scale: 1 }), // nautical miles
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Navigation routes and waypoints
export const routes = pgTable("routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vesselId: varchar("vessel_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  waypoints: json("waypoints").notNull(),
  totalDistance: decimal("total_distance", { precision: 8, scale: 2 }), // nautical miles
  estimatedDuration: integer("estimated_duration"), // minutes
  status: text("status").default("planned").notNull(), // planned, active, completed, cancelled
  createdAt: timestamp("created_at").defaultNow().notNull(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
});

// Weather and sea condition data
export const weatherData = pgTable("weather_data", {
  id: serial("id").primaryKey(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  temperature: decimal("temperature", { precision: 4, scale: 1 }),
  humidity: decimal("humidity", { precision: 5, scale: 2 }),
  windSpeed: decimal("wind_speed", { precision: 4, scale: 1 }),
  windDirection: decimal("wind_direction", { precision: 5, scale: 2 }),
  waveHeight: decimal("wave_height", { precision: 4, scale: 2 }),
  swellHeight: decimal("swell_height", { precision: 4, scale: 2 }),
  visibility: decimal("visibility", { precision: 4, scale: 1 }),
  pressure: decimal("pressure", { precision: 6, scale: 2 }),
  condition: text("condition"), // sunny, cloudy, rainy, stormy
  forecast: json("forecast"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// AI-generated insights and recommendations
export const aiInsights = pgTable("ai_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vesselId: varchar("vessel_id"),
  type: text("type").notNull(), // fishing_zone, weather_pattern, fuel_optimization, route_optimization
  title: text("title").notNull(),
  description: text("description").notNull(),
  confidence: decimal("confidence", { precision: 5, scale: 2 }).notNull(), // 0-100
  recommendation: text("recommendation"),
  actionable: boolean("actionable").default(true),
  priority: text("priority").default("medium").notNull(), // low, medium, high, critical
  data: json("data"), // Additional context data
  status: text("status").default("active").notNull(), // active, dismissed, acted_upon
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
});

// System alerts and notifications
export const systemAlerts = pgTable("system_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vesselId: varchar("vessel_id"),
  type: text("type").notNull(), // info, warning, error, emergency
  message: text("message").notNull(),
  source: text("source"), // sensor, system, user, ai
  acknowledged: boolean("acknowledged").default(false),
  acknowledgedBy: varchar("acknowledged_by"),
  acknowledgedAt: timestamp("acknowledged_at"),
  data: json("data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Fishing and operational activities
export const fishingActivities = pgTable("fishing_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vesselId: varchar("vessel_id").notNull(),
  startLatitude: decimal("start_latitude", { precision: 10, scale: 8 }).notNull(),
  startLongitude: decimal("start_longitude", { precision: 11, scale: 8 }).notNull(),
  endLatitude: decimal("end_latitude", { precision: 10, scale: 8 }),
  endLongitude: decimal("end_longitude", { precision: 11, scale: 8 }),
  species: text("species"), // sardine, anchovy, tuna, etc.
  catchQuantity: decimal("catch_quantity", { precision: 8, scale: 2 }), // kg
  depth: decimal("depth", { precision: 6, scale: 2 }), // meters
  gearType: text("gear_type"), // purse_seine, trawl, longline
  waterTemp: decimal("water_temp", { precision: 5, scale: 2 }),
  notes: text("notes"),
  startedAt: timestamp("started_at").notNull(),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Export insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  vesselId: true,
});

export const insertVesselSchema = createInsertSchema(vessels).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVesselPositionSchema = createInsertSchema(vesselPositions).omit({
  id: true,
  timestamp: true,
});

export const insertVesselTelemetrySchema = createInsertSchema(vesselTelemetry).omit({
  id: true,
  timestamp: true,
});

export const insertRouteSchema = createInsertSchema(routes).omit({
  id: true,
  createdAt: true,
  startedAt: true,
  completedAt: true,
});

export const insertWeatherDataSchema = createInsertSchema(weatherData).omit({
  id: true,
  timestamp: true,
});

export const insertAiInsightSchema = createInsertSchema(aiInsights).omit({
  id: true,
  createdAt: true,
});

export const insertSystemAlertSchema = createInsertSchema(systemAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertFishingActivitySchema = createInsertSchema(fishingActivities).omit({
  id: true,
  createdAt: true,
});

// Export types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertVessel = z.infer<typeof insertVesselSchema>;
export type Vessel = typeof vessels.$inferSelect;

export type InsertVesselPosition = z.infer<typeof insertVesselPositionSchema>;
export type VesselPosition = typeof vesselPositions.$inferSelect;

export type InsertVesselTelemetry = z.infer<typeof insertVesselTelemetrySchema>;
export type VesselTelemetry = typeof vesselTelemetry.$inferSelect;

export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type Route = typeof routes.$inferSelect;

export type InsertWeatherData = z.infer<typeof insertWeatherDataSchema>;
export type WeatherData = typeof weatherData.$inferSelect;

export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;
export type AiInsight = typeof aiInsights.$inferSelect;

export type InsertSystemAlert = z.infer<typeof insertSystemAlertSchema>;
export type SystemAlert = typeof systemAlerts.$inferSelect;

export type InsertFishingActivity = z.infer<typeof insertFishingActivitySchema>;
export type FishingActivity = typeof fishingActivities.$inferSelect;
