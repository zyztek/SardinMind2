import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, desc, and, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { 
  users, 
  vessels,
  vesselPositions,
  vesselTelemetry,
  routes,
  weatherData,
  aiInsights,
  systemAlerts,
  fishingActivities,
  type InsertUser,
  type User,
  type InsertVessel,
  type Vessel,
  type InsertVesselPosition,
  type VesselPosition,
  type InsertVesselTelemetry,
  type VesselTelemetry,
  type InsertRoute,
  type Route,
  type InsertWeatherData,
  type WeatherData,
  type InsertAiInsight,
  type AiInsight,
  type InsertSystemAlert,
  type SystemAlert,
  type InsertFishingActivity,
  type FishingActivity
} from "@shared/schema";

class DatabaseStorage {
  private db: ReturnType<typeof drizzle>;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is required');
    }
    
    try {
      const connection = postgres(process.env.DATABASE_URL);
      this.db = drizzle(connection);
    } catch (error) {
      console.error('Failed to connect to database:', error);
      throw new Error('Database connection failed');
    }
  }

  // User management
  async createUser(user: InsertUser): Promise<User> {
    // Hash password before storing
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const userWithHashedPassword = { ...user, password: hashedPassword };
    
    const [newUser] = await this.db.insert(users).values(userWithHashedPassword).returning();
    return newUser;
  }

  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) {
      return null;
    }
    
    const isValidPassword = await this.verifyPassword(password, user.password);
    return isValidPassword ? user : null;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = await this.db.select().from(users).where(eq(users.username, username)).limit(1);
    return user[0];
  }

  async getUserById(id: string): Promise<User | undefined> {
    const user = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return user[0];
  }

  // Vessel management
  async createVessel(vessel: InsertVessel): Promise<Vessel> {
    const [newVessel] = await this.db.insert(vessels).values(vessel).returning();
    return newVessel;
  }

  async getAllVessels(): Promise<Vessel[]> {
    return await this.db.select().from(vessels).where(eq(vessels.status, "active"));
  }

  async getVesselById(id: string): Promise<Vessel | undefined> {
    const vessel = await this.db.select().from(vessels).where(eq(vessels.id, id)).limit(1);
    return vessel[0];
  }

  async updateVessel(id: string, updates: Partial<InsertVessel>): Promise<Vessel | undefined> {
    const [updated] = await this.db.update(vessels)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(vessels.id, id))
      .returning();
    return updated;
  }

  // Vessel positions and tracking
  async addVesselPosition(position: InsertVesselPosition): Promise<VesselPosition> {
    const [newPosition] = await this.db.insert(vesselPositions).values(position).returning();
    return newPosition;
  }

  async getLatestVesselPosition(vesselId: string): Promise<VesselPosition | undefined> {
    const position = await this.db.select()
      .from(vesselPositions)
      .where(eq(vesselPositions.vesselId, vesselId))
      .orderBy(desc(vesselPositions.timestamp))
      .limit(1);
    return position[0];
  }

  async getVesselPositionHistory(vesselId: string, hours = 24): Promise<VesselPosition[]> {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    return await this.db.select()
      .from(vesselPositions)
      .where(and(
        eq(vesselPositions.vesselId, vesselId),
        sql`${vesselPositions.timestamp} >= ${since}`
      ))
      .orderBy(desc(vesselPositions.timestamp));
  }

  // Vessel telemetry
  async addVesselTelemetry(telemetry: InsertVesselTelemetry): Promise<VesselTelemetry> {
    const [newTelemetry] = await this.db.insert(vesselTelemetry).values(telemetry).returning();
    return newTelemetry;
  }

  async getLatestVesselTelemetry(vesselId: string): Promise<VesselTelemetry | undefined> {
    const telemetry = await this.db.select()
      .from(vesselTelemetry)
      .where(eq(vesselTelemetry.vesselId, vesselId))
      .orderBy(desc(vesselTelemetry.timestamp))
      .limit(1);
    return telemetry[0];
  }

  async getVesselTelemetryHistory(vesselId: string, hours = 24): Promise<VesselTelemetry[]> {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    return await this.db.select()
      .from(vesselTelemetry)
      .where(and(
        eq(vesselTelemetry.vesselId, vesselId),
        sql`${vesselTelemetry.timestamp} >= ${since}`
      ))
      .orderBy(desc(vesselTelemetry.timestamp));
  }

  // Routes and navigation
  async createRoute(route: InsertRoute): Promise<Route> {
    const [newRoute] = await this.db.insert(routes).values([route]).returning();
    return newRoute;
  }

  async getVesselRoutes(vesselId: string): Promise<Route[]> {
    return await this.db.select()
      .from(routes)
      .where(eq(routes.vesselId, vesselId))
      .orderBy(desc(routes.createdAt));
  }

  async getActiveRoute(vesselId: string): Promise<Route | undefined> {
    const route = await this.db.select()
      .from(routes)
      .where(and(
        eq(routes.vesselId, vesselId),
        eq(routes.status, "active")
      ))
      .limit(1);
    return route[0];
  }

  async updateRouteStatus(routeId: string, status: string): Promise<Route | undefined> {
    const updates: any = { status };
    if (status === "active") updates.startedAt = new Date();
    if (status === "completed") updates.completedAt = new Date();

    const [updated] = await this.db.update(routes)
      .set(updates)
      .where(eq(routes.id, routeId))
      .returning();
    return updated;
  }

  // Weather data
  async addWeatherData(weather: InsertWeatherData): Promise<WeatherData> {
    const [newWeather] = await this.db.insert(weatherData).values([weather]).returning();
    return newWeather;
  }

  async getWeatherAtLocation(lat: number, lng: number, radiusKm = 50): Promise<WeatherData[]> {
    // Using Haversine formula for geospatial query
    return await this.db.select()
      .from(weatherData)
      .where(
        sql`(
          6371 * acos(
            cos(radians(${lat})) * 
            cos(radians(${weatherData.latitude})) * 
            cos(radians(${weatherData.longitude}) - radians(${lng})) + 
            sin(radians(${lat})) * 
            sin(radians(${weatherData.latitude}))
          )
        ) <= ${radiusKm}`
      )
      .orderBy(desc(weatherData.timestamp))
      .limit(10);
  }

  // AI Insights
  async createAiInsight(insight: InsertAiInsight): Promise<AiInsight> {
    const [newInsight] = await this.db.insert(aiInsights).values(insight).returning();
    return newInsight;
  }

  async getActiveAiInsights(vesselId?: string): Promise<AiInsight[]> {
    const conditions = [eq(aiInsights.status, "active")];
    if (vesselId) conditions.push(eq(aiInsights.vesselId, vesselId));
    
    return await this.db.select()
      .from(aiInsights)
      .where(and(...conditions))
      .orderBy(desc(aiInsights.createdAt));
  }

  async updateAiInsightStatus(insightId: string, status: string): Promise<AiInsight | undefined> {
    const [updated] = await this.db.update(aiInsights)
      .set({ status })
      .where(eq(aiInsights.id, insightId))
      .returning();
    return updated;
  }

  // System alerts
  async createSystemAlert(alert: InsertSystemAlert): Promise<SystemAlert> {
    const [newAlert] = await this.db.insert(systemAlerts).values(alert).returning();
    return newAlert;
  }

  async getUnacknowledgedAlerts(vesselId?: string): Promise<SystemAlert[]> {
    const conditions = [eq(systemAlerts.acknowledged, false)];
    if (vesselId) conditions.push(eq(systemAlerts.vesselId, vesselId));

    return await this.db.select()
      .from(systemAlerts)
      .where(and(...conditions))
      .orderBy(desc(systemAlerts.createdAt));
  }

  async acknowledgeAlert(alertId: string, userId: string): Promise<SystemAlert | undefined> {
    const [updated] = await this.db.update(systemAlerts)
      .set({ 
        acknowledged: true, 
        acknowledgedBy: userId, 
        acknowledgedAt: new Date() 
      })
      .where(eq(systemAlerts.id, alertId))
      .returning();
    return updated;
  }

  // Fishing activities
  async createFishingActivity(activity: InsertFishingActivity): Promise<FishingActivity> {
    const [newActivity] = await this.db.insert(fishingActivities).values(activity).returning();
    return newActivity;
  }

  async getVesselFishingActivities(vesselId: string, days = 30): Promise<FishingActivity[]> {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    return await this.db.select()
      .from(fishingActivities)
      .where(and(
        eq(fishingActivities.vesselId, vesselId),
        sql`${fishingActivities.startedAt} >= ${since}`
      ))
      .orderBy(desc(fishingActivities.startedAt));
  }

  async getFishingStatsBySpecies(vesselId: string, days = 30): Promise<any[]> {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const stats = await this.db.select({
      species: fishingActivities.species,
      totalCatch: sql<number>`sum(${fishingActivities.catchQuantity})`,
      tripCount: sql<number>`count(*)`,
      avgDepth: sql<number>`avg(${fishingActivities.depth})`
    })
    .from(fishingActivities)
    .where(and(
      eq(fishingActivities.vesselId, vesselId),
      sql`${fishingActivities.startedAt} >= ${since}`
    ))
    .groupBy(fishingActivities.species);
    
    return stats;
  }
}

// Create singleton instance
const storage = new DatabaseStorage();
export default storage;

// Export for testing
export { DatabaseStorage };