import { pgTable, text, serial, timestamp, boolean, doublePrecision, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").unique().notNull(),
  password: text("password").notNull(),
  role: text("role").default("user"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vessels = pgTable("vessels", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  status: text("status").default("active"),
  speed: doublePrecision("speed").default(0),
  heading: doublePrecision("heading").default(0),
  fuelLevel: doublePrecision("fuel_level").default(100),
  batteryLevel: doublePrecision("battery_level").default(100),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const vesselPositions = pgTable("vessel_positions", {
  id: serial("id").primaryKey(),
  vesselId: integer("vessel_id").references(() => vessels.id),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const vesselTelemetry = pgTable("vessel_telemetry", {
  id: serial("id").primaryKey(),
  vesselId: integer("vessel_id").references(() => vessels.id),
  engineRpm: integer("engine_rpm"),
  coolantTemp: doublePrecision("coolant_temp"),
  oilPressure: doublePrecision("oil_pressure"),
  vibration: doublePrecision("vibration"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  vesselId: integer("vessel_id").references(() => vessels.id),
  name: text("name").notNull(),
  waypoints: jsonb("waypoints").notNull(),
  status: text("status").default("planned"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const weatherData = pgTable("weather_data", {
  id: serial("id").primaryKey(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  temp: doublePrecision("temp"),
  windSpeed: doublePrecision("wind_speed"),
  windDirection: doublePrecision("wind_direction"),
  waveHeight: doublePrecision("wave_height"),
  pressure: doublePrecision("pressure"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const aiInsights = pgTable("ai_insights", {
  id: serial("id").primaryKey(),
  vesselId: integer("vessel_id").references(() => vessels.id),
  title: text("title").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  recommendation: text("recommendation"),
  confidence: doublePrecision("confidence").default(0),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const systemAlerts = pgTable("system_alerts", {
  id: serial("id").primaryKey(),
  vesselId: integer("vessel_id").references(() => vessels.id),
  type: text("type").notNull(),
  severity: text("severity").default("info"),
  message: text("message").notNull(),
  acknowledged: boolean("acknowledged").default(false),
  acknowledgedBy: integer("acknowledged_by").references(() => users.id),
  acknowledgedAt: timestamp("acknowledged_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fishingActivities = pgTable("fishing_activities", {
  id: serial("id").primaryKey(),
  vesselId: integer("vessel_id").references(() => vessels.id),
  zoneId: text("zone_id"),
  species: text("species"),
  catchQuantity: doublePrecision("catch_quantity"),
  depth: doublePrecision("depth"),
  waterTemp: doublePrecision("water_temp"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
});

export const insertUserSchema = createInsertSchema(users);
export const insertVesselSchema = createInsertSchema(vessels);
export const insertVesselPositionSchema = createInsertSchema(vesselPositions);
export const insertVesselTelemetrySchema = createInsertSchema(vesselTelemetry);
export const insertRouteSchema = createInsertSchema(routes);
export const insertWeatherDataSchema = createInsertSchema(weatherData);
export const insertAiInsightSchema = createInsertSchema(aiInsights);
export const insertSystemAlertSchema = createInsertSchema(systemAlerts);
export const insertFishingActivitySchema = createInsertSchema(fishingActivities);

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Vessel = typeof vessels.$inferSelect;
export type InsertVessel = z.infer<typeof insertVesselSchema>;
export type VesselPosition = typeof vesselPositions.$inferSelect;
export type InsertVesselPosition = z.infer<typeof insertVesselPositionSchema>;
export type VesselTelemetry = typeof vesselTelemetry.$inferSelect;
export type InsertVesselTelemetry = z.infer<typeof insertVesselTelemetrySchema>;
export type Route = typeof routes.$inferSelect;
export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type WeatherData = typeof weatherData.$inferSelect;
export type InsertWeatherData = z.infer<typeof insertWeatherDataSchema>;
export type AiInsight = typeof aiInsights.$inferSelect;
export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;
export type SystemAlert = typeof systemAlerts.$inferSelect;
export type InsertSystemAlert = z.infer<typeof insertSystemAlertSchema>;
export type FishingActivity = typeof fishingActivities.$inferSelect;
export type InsertFishingActivity = z.infer<typeof insertFishingActivitySchema>;
