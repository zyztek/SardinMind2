import bcrypt from "bcryptjs";
import { 
  users, vessels, vesselPositions, vesselTelemetry, routes, 
  weatherData, aiInsights, systemAlerts, fishingActivities,
  type User, type InsertUser, type Vessel, type InsertVessel,
  type VesselPosition, type InsertVesselPosition,
  type VesselTelemetry, type InsertVesselTelemetry,
  type Route, type InsertRoute, type WeatherData, type InsertWeatherData,
  type AiInsight, type InsertAiInsight, type SystemAlert, type InsertSystemAlert,
  type FishingActivity, type InsertFishingActivity
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getVessel(id: number): Promise<Vessel | undefined>;
  getAllVessels(): Promise<Vessel[]>;
  createVessel(vessel: InsertVessel): Promise<Vessel>;
  getLatestPosition(vesselId: number): Promise<VesselPosition | undefined>;
  addPosition(position: InsertVesselPosition): Promise<VesselPosition>;
  getLatestTelemetry(vesselId: number): Promise<VesselTelemetry | undefined>;
  addTelemetry(telemetry: InsertVesselTelemetry): Promise<VesselTelemetry>;
  getAiInsights(): Promise<AiInsight[]>;
  createAiInsight(insight: InsertAiInsight): Promise<AiInsight>;
  getAlerts(): Promise<SystemAlert[]>;
  createAlert(alert: InsertSystemAlert): Promise<SystemAlert>;
  authenticateUser(username: string, password: string): Promise<User | null>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private vessels: Map<number, Vessel>;
  private positions: Map<number, VesselPosition>;
  private telemetry: Map<number, VesselTelemetry>;
  private insights: Map<number, AiInsight>;
  private alerts: Map<number, SystemAlert>;
  private currentId: number;

  constructor() {
    this.users = new Map();
    this.vessels = new Map();
    this.positions = new Map();
    this.telemetry = new Map();
    this.insights = new Map();
    this.alerts = new Map();
    this.currentId = 1;
    this.seed();
  }

  private seed() {
    const vesselId = this.currentId++;
    this.vessels.set(vesselId, {
      id: vesselId,
      name: "SARDIN ALPHA",
      type: "Fishing Trawler",
      status: "active",
      speed: 12.5,
      heading: 45,
      fuelLevel: 78,
      batteryLevel: 92,
      updatedAt: new Date()
    });

    const insightId = this.currentId++;
    this.insights.set(insightId, {
      id: insightId,
      vesselId,
      title: "Optimized Fishing Zone",
      type: "fishing",
      description: "Surface temp and currents indicate high tuna density in Sector B-12.",
      recommendation: "Adjust course to 42.3N, 70.1W",
      confidence: 0.85,
      status: "active",
      createdAt: new Date()
    });

    const alertId = this.currentId++;
    this.alerts.set(alertId, {
      id: alertId,
      vesselId,
      type: "warning",
      severity: "warning",
      message: "Strong swells predicted in the next 2 hours.",
      acknowledged: false,
      acknowledgedBy: null,
      acknowledgedAt: null,
      createdAt: new Date()
    });
  }

  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.currentId++;
    const newUser: User = { 
      ...user, 
      id, 
      role: user.role || "user", 
      createdAt: new Date() 
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async getVessel(id: number): Promise<Vessel | undefined> {
    return this.vessels.get(id);
  }

  async getAllVessels(): Promise<Vessel[]> {
    return Array.from(this.vessels.values());
  }

  async createVessel(vessel: InsertVessel): Promise<Vessel> {
    const id = this.currentId++;
    const newVessel: Vessel = { 
      ...vessel, 
      id, 
      status: vessel.status || "active",
      speed: vessel.speed || 0,
      heading: vessel.heading || 0,
      fuelLevel: vessel.fuelLevel || 100,
      batteryLevel: vessel.batteryLevel || 100,
      updatedAt: new Date() 
    };
    this.vessels.set(id, newVessel);
    return newVessel;
  }

  async getLatestPosition(vesselId: number): Promise<VesselPosition | undefined> {
    return Array.from(this.positions.values())
      .filter(p => p.vesselId === vesselId)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime())[0];
  }

  async addPosition(position: InsertVesselPosition): Promise<VesselPosition> {
    const id = this.currentId++;
    const newPos: VesselPosition = { 
      ...position, 
      id, 
      vesselId: position.vesselId || null,
      timestamp: new Date() 
    };
    this.positions.set(id, newPos);
    return newPos;
  }

  async getLatestTelemetry(vesselId: number): Promise<VesselTelemetry | undefined> {
    return Array.from(this.telemetry.values())
      .filter(t => t.vesselId === vesselId)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime())[0];
  }

  async addTelemetry(telemetry: InsertVesselTelemetry): Promise<VesselTelemetry> {
    const id = this.currentId++;
    const newTel: VesselTelemetry = { 
      ...telemetry, 
      id, 
      vesselId: telemetry.vesselId || null,
      engineRpm: telemetry.engineRpm || null,
      coolantTemp: telemetry.coolantTemp || null,
      oilPressure: telemetry.oilPressure || null,
      vibration: telemetry.vibration || null,
      timestamp: new Date() 
    };
    this.telemetry.set(id, newTel);
    return newTel;
  }

  async getAiInsights(): Promise<AiInsight[]> {
    return Array.from(this.insights.values()).sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createAiInsight(insight: InsertAiInsight): Promise<AiInsight> {
    const id = this.currentId++;
    const newInsight: AiInsight = { 
      ...insight, 
      id, 
      vesselId: insight.vesselId || null,
      status: insight.status || "active",
      recommendation: insight.recommendation || null,
      confidence: insight.confidence || 0,
      createdAt: new Date() 
    };
    this.insights.set(id, newInsight);
    return newInsight;
  }

  async getAlerts(): Promise<SystemAlert[]> {
    return Array.from(this.alerts.values()).sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createAlert(alert: InsertSystemAlert): Promise<SystemAlert> {
    const id = this.currentId++;
    const newAlert: SystemAlert = { 
      ...alert, 
      id, 
      vesselId: alert.vesselId || null,
      severity: alert.severity || "info",
      acknowledged: alert.acknowledged || false,
      acknowledgedBy: alert.acknowledgedBy || null,
      acknowledgedAt: alert.acknowledgedAt || null,
      createdAt: new Date() 
    };
    this.alerts.set(id, newAlert);
    return newAlert;
  }
}

export const storage = new MemStorage();
export default storage;
