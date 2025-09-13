import storage from './storage';
import type MaritimeWebSocketService from './websocket';

/**
 * Maritime Data Sources Service  
 * Integrates with real-world maritime data APIs for weather, vessel tracking, and navigation
 */
class DataSourcesService {
  private wsService?: MaritimeWebSocketService;

  /**
   * Set the WebSocket service for real-time broadcasts
   */
  setWebSocketService(wsService: MaritimeWebSocketService): void {
    this.wsService = wsService;
  }

  /**
   * Simple retry mechanism with exponential backoff
   */
  private async retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    baseDelay = 1000
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        if (attempt === maxRetries) {
          break; // Don't wait after the final attempt
        }
        
        // Exponential backoff with jitter
        const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
        console.log(`API call failed, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries + 1})`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError!;
  }
  private baseUrls = {
    // OpenWeatherMap for marine weather data
    weather: 'https://api.openweathermap.org/data/2.5',
    marine: 'https://api.openweathermap.org/data/2.5/marine',
    
    // Marine Traffic API for vessel positions (would require API key)
    marineTraffic: 'https://services.marinetraffic.com/api',
    
    // NOAA Marine Weather Services
    noaa: 'https://api.weather.gov/marine',
    
    // AIS Hub for vessel data
    aisHub: 'https://www.aishub.net/api',
  };

  /**
   * Fetch real weather data from OpenWeatherMap Marine API
   */
  async fetchWeatherData(lat: number, lng: number): Promise<any> {
    try {
      // Note: In production, you would use process.env.OPENWEATHER_API_KEY
      const apiKey = process.env.OPENWEATHER_API_KEY || 'demo_key';
      
      if (apiKey === 'demo_key') {
        // Return mock weather data when no API key is configured
        return this.generateMockWeatherData(lat, lng);
      }

      const weatherUrl = `${this.baseUrls.weather}/weather?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`;
      const marineUrl = `${this.baseUrls.weather}/onecall?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric&exclude=minutely,alerts`;

      // Fetch both general weather and marine-specific data with retries
      const [weatherResponse, marineResponse] = await Promise.allSettled([
        this.retryWithBackoff(() => fetch(weatherUrl), 2, 500),
        this.retryWithBackoff(() => fetch(marineUrl), 2, 500)
      ]);

      let weatherData = null;
      let marineData = null;

      if (weatherResponse.status === 'fulfilled' && weatherResponse.value.ok) {
        weatherData = await weatherResponse.value.json();
      }

      if (marineResponse.status === 'fulfilled' && marineResponse.value.ok) {
        marineData = await marineResponse.value.json();
      }

      // Transform API response to our schema
      const transformedData = this.transformWeatherData(weatherData, marineData, lat, lng);
      
      // Store in database
      await storage.addWeatherData(transformedData);
      
      // Broadcast weather update via WebSocket
      if (this.wsService) {
        this.wsService.broadcastWeatherUpdate(transformedData);
      }
      
      return transformedData;

    } catch (error) {
      console.error('Weather data fetch failed:', error);
      // Fallback to mock data on API failure
      return this.generateMockWeatherData(lat, lng);
    }
  }

  /**
   * Generate mock weather data for demonstration purposes
   */
  private generateMockWeatherData(lat: number, lng: number): any {
    const baseTemp = 15 + Math.sin(lat * Math.PI / 180) * 10; // Temperature varies by latitude
    const seasonalFactor = Math.cos((new Date().getMonth() - 6) * Math.PI / 6); // Seasonal variation
    
    return {
      latitude: lat.toString(),
      longitude: lng.toString(),
      temperature: (baseTemp + seasonalFactor * 5 + (Math.random() - 0.5) * 4).toFixed(1),
      humidity: (60 + Math.random() * 30).toFixed(1),
      windSpeed: (8 + Math.random() * 15).toFixed(1),
      windDirection: Math.floor(Math.random() * 360),
      waveHeight: (0.5 + Math.random() * 2.5).toFixed(1),
      swellHeight: (0.3 + Math.random() * 1.8).toFixed(1),
      visibility: (5 + Math.random() * 10).toFixed(1),
      pressure: (1000 + Math.random() * 30).toFixed(1),
      condition: this.getRandomCondition(),
      forecast: this.generateForecast()
    };
  }

  /**
   * Transform external weather API data to our internal schema
   */
  private transformWeatherData(weatherData: any, marineData: any, lat: number, lng: number): any {
    if (!weatherData) {
      return this.generateMockWeatherData(lat, lng);
    }

    return {
      latitude: lat.toString(),
      longitude: lng.toString(),
      temperature: weatherData.main?.temp?.toString() || '18',
      humidity: weatherData.main?.humidity?.toString() || '75',
      windSpeed: weatherData.wind?.speed ? (weatherData.wind.speed * 1.94384).toFixed(1) : '12', // Convert m/s to knots
      windDirection: weatherData.wind?.deg || Math.floor(Math.random() * 360),
      waveHeight: marineData?.current?.wave_height?.toString() || (Math.random() * 2 + 0.5).toFixed(1),
      swellHeight: marineData?.current?.swell_height?.toString() || (Math.random() * 1.5 + 0.3).toFixed(1),
      visibility: weatherData.visibility ? (weatherData.visibility / 1852).toFixed(1) : '8.5', // Convert meters to nautical miles
      pressure: weatherData.main?.pressure?.toString() || '1013',
      condition: this.mapWeatherCondition(weatherData.weather?.[0]?.main || 'Clear'),
      forecast: marineData?.hourly ? this.transformForecastData(marineData.hourly.slice(0, 8)) : this.generateForecast()
    };
  }

  /**
   * Map OpenWeatherMap conditions to our system conditions
   */
  private mapWeatherCondition(condition: string): string {
    const conditionMap: { [key: string]: string } = {
      'Clear': 'sunny',
      'Clouds': 'cloudy',
      'Rain': 'rainy',
      'Drizzle': 'rainy',
      'Thunderstorm': 'stormy',
      'Snow': 'cloudy',
      'Mist': 'cloudy',
      'Fog': 'cloudy'
    };
    
    return conditionMap[condition] || 'cloudy';
  }

  /**
   * Transform forecast data from API
   */
  private transformForecastData(hourlyData: any[]): any[] {
    return hourlyData.map((hour: any) => ({
      time: new Date(hour.dt * 1000).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      temp: Math.round(hour.temp || hour.temperature || 18),
      condition: this.mapWeatherCondition(hour.weather?.[0]?.main || 'Clear'),
      wind: Math.round((hour.wind_speed || 5) * 1.94384) // Convert m/s to knots
    }));
  }

  /**
   * Generate sample forecast data
   */
  private generateForecast(): any[] {
    const forecast = [];
    const baseTemp = 18;
    const conditions = ['sunny', 'cloudy', 'rainy'];
    
    for (let i = 0; i < 4; i++) {
      const hour = (new Date().getHours() + i * 6) % 24;
      forecast.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        temp: Math.round(baseTemp + (Math.random() - 0.5) * 6),
        condition: conditions[Math.floor(Math.random() * conditions.length)],
        wind: Math.round(8 + Math.random() * 15)
      });
    }
    
    return forecast;
  }

  /**
   * Get random weather condition for mock data
   */
  private getRandomCondition(): string {
    const conditions = ['sunny', 'cloudy', 'rainy'];
    return conditions[Math.floor(Math.random() * conditions.length)];
  }

  /**
   * Simulate vessel tracking data (in production, would connect to AIS/MarineTraffic APIs)
   */
  async fetchVesselPositions(vesselId: string): Promise<any> {
    try {
      // In production, this would call real AIS APIs like MarineTraffic
      // const response = await fetch(`${this.baseUrls.marineTraffic}/exportvessel/${apiKey}/${vesselId}/protocol:json`);
      
      // For now, generate realistic vessel movement
      return this.generateVesselMovement(vesselId);
      
    } catch (error) {
      console.error('Vessel position fetch failed:', error);
      return this.generateVesselMovement(vesselId);
    }
  }

  /**
   * Generate realistic vessel movement simulation
   */
  private async generateVesselMovement(vesselId: string): Promise<any> {
    const lastPosition = await storage.getLatestVesselPosition(vesselId);
    
    if (!lastPosition) {
      // Generate initial position near a major port (example: near Lisbon, Portugal)
      const initialPosition = {
        vesselId,
        latitude: (38.7223 + (Math.random() - 0.5) * 0.1).toFixed(8),
        longitude: (-9.1393 + (Math.random() - 0.5) * 0.1).toFixed(8),
        heading: Math.floor(Math.random() * 360).toString(),
        speed: (8 + Math.random() * 12).toFixed(1),
        course: Math.floor(Math.random() * 360).toString(),
        altitude: '0'
      };

      // Store the initial position to fix tracking/history
      await storage.addVesselPosition(initialPosition);
      
      // Broadcast initial position via WebSocket
      if (this.wsService) {
        this.wsService.broadcastVesselUpdate(vesselId, initialPosition);
      }
      
      return initialPosition;
    }

    // Simulate realistic vessel movement
    const currentLat = parseFloat(lastPosition.latitude);
    const currentLng = parseFloat(lastPosition.longitude);
    const currentHeading = parseFloat(lastPosition.heading || '0');
    const currentSpeed = parseFloat(lastPosition.speed || '10');

    // Small random course adjustments
    const headingChange = (Math.random() - 0.5) * 10;
    const newHeading = (currentHeading + headingChange + 360) % 360;
    
    // Speed variations
    const speedChange = (Math.random() - 0.5) * 2;
    const newSpeed = Math.max(2, Math.min(20, currentSpeed + speedChange));

    // Calculate new position based on heading and speed
    const distanceKm = newSpeed * 1.852 * (5 / 60); // 5 minutes of travel converted to km
    const earthRadius = 6371; // Earth radius in km

    const deltaLat = (distanceKm / earthRadius) * Math.cos(newHeading * Math.PI / 180) * (180 / Math.PI);
    const deltaLng = (distanceKm / earthRadius) * Math.sin(newHeading * Math.PI / 180) * (180 / Math.PI) / Math.cos(currentLat * Math.PI / 180);

    const newPosition = {
      vesselId,
      latitude: (currentLat + deltaLat).toFixed(8),
      longitude: (currentLng + deltaLng).toFixed(8),
      heading: newHeading.toFixed(2),
      speed: newSpeed.toFixed(1),
      course: newHeading.toFixed(2),
      altitude: '0'
    };

    // Store the new position
    await storage.addVesselPosition(newPosition);
    
    // Broadcast position update via WebSocket
    if (this.wsService) {
      this.wsService.broadcastVesselUpdate(vesselId, newPosition);
    }
    
    return newPosition;
  }

  /**
   * Generate realistic vessel telemetry data
   */
  async generateVesselTelemetry(vesselId: string): Promise<any> {
    try {
      const position = await storage.getLatestVesselPosition(vesselId);
      const lastTelemetry = await storage.getLatestVesselTelemetry(vesselId);
      
      const speed = position ? parseFloat(position.speed || '10') : 10;
      
      // Generate realistic engine parameters based on vessel speed
      const baseRpm = Math.round(speed * 100 + 1200); // Rough correlation between speed and RPM
      const rpmVariation = Math.round((Math.random() - 0.5) * 100);
      
      // Generate realistic fuel consumption based on RPM
      const lastFuelLevel = lastTelemetry ? parseFloat(lastTelemetry.fuelLevel || '80') : 80;
      const fuelConsumption = (baseRpm / 1000) * 0.1; // Rough fuel consumption rate
      const newFuelLevel = Math.max(5, lastFuelLevel - fuelConsumption * (Math.random() + 0.5));

      const telemetryData = {
        vesselId,
        engineRpm: baseRpm + rpmVariation,
        engineTemp: Math.round(75 + speed * 2 + (Math.random() - 0.5) * 10).toString(),
        fuelLevel: newFuelLevel.toFixed(1),
        batteryVoltage: (12.2 + Math.random() * 1.6).toFixed(2),
        waterTemp: (15 + Math.sin(Date.now() / 86400000) * 8 + (Math.random() - 0.5) * 3).toFixed(2),
        windSpeed: (8 + Math.random() * 12).toFixed(1),
        windDirection: Math.floor(Math.random() * 360).toString(),
        waveHeight: (0.8 + Math.random() * 1.5).toFixed(2),
        barometricPressure: (1005 + Math.random() * 20).toFixed(2),
        humidity: (65 + Math.random() * 25).toFixed(2),
        visibility: (6 + Math.random() * 8).toFixed(1)
      };

      // Store telemetry data
      await storage.addVesselTelemetry(telemetryData);
      
      // Broadcast telemetry update via WebSocket
      if (this.wsService) {
        this.wsService.broadcastTelemetryUpdate(vesselId, telemetryData);
      }
      
      return telemetryData;
      
    } catch (error) {
      console.error('Telemetry generation failed:', error);
      throw error;
    }
  }

  /**
   * Start real-time data simulation for all vessels
   */
  async startRealTimeSimulation(): Promise<void> {
    const vessels = await storage.getAllVessels();
    
    if (vessels.length === 0) {
      console.log('No vessels found for simulation');
      return;
    }

    console.log(`Starting real-time simulation for ${vessels.length} vessels`);
    
    // Update vessel data every 5 minutes
    const updateInterval = 5 * 60 * 1000; // 5 minutes in milliseconds
    
    setInterval(async () => {
      for (const vessel of vessels) {
        try {
          // Update position and telemetry for each vessel
          await Promise.all([
            this.fetchVesselPositions(vessel.id),
            this.generateVesselTelemetry(vessel.id)
          ]);
          
          // Fetch weather data for vessel's current location
          const position = await storage.getLatestVesselPosition(vessel.id);
          if (position) {
            await this.fetchWeatherData(
              parseFloat(position.latitude), 
              parseFloat(position.longitude)
            );
          }
          
        } catch (error) {
          console.error(`Failed to update data for vessel ${vessel.id}:`, error);
        }
      }
    }, updateInterval);

    console.log('Real-time maritime data simulation started');
  }

  /**
   * Initialize sample vessels if none exist
   */
  async initializeSampleVessels(): Promise<void> {
    const existingVessels = await storage.getAllVessels();
    
    if (existingVessels.length === 0) {
      console.log('Initializing sample vessels...');
      
      const sampleVessels = [
        {
          name: 'MS Sardina',
          type: 'fishing',
          imo: 'IMO1234567',
          callSign: 'CTSA01',
          length: '24.5',
          beam: '6.2',
          draft: '2.1',
          grossTonnage: 45,
          maxSpeed: '14.0',
          homePort: 'Sesimbra'
        },
        {
          name: 'FV Oceanic',
          type: 'fishing',
          imo: 'IMO2345678',
          callSign: 'CTSA02', 
          length: '32.0',
          beam: '8.0',
          draft: '2.8',
          grossTonnage: 85,
          maxSpeed: '16.5',
          homePort: 'Peniche'
        }
      ];

      for (const vesselData of sampleVessels) {
        const vessel = await storage.createVessel(vesselData);
        console.log(`Created sample vessel: ${vessel.name} (${vessel.id})`);
        
        // Generate initial position and telemetry
        await this.fetchVesselPositions(vessel.id);
        await this.generateVesselTelemetry(vessel.id);
      }
      
      console.log('Sample vessels initialized');
    }
  }

  /**
   * Validate data sources connectivity with detailed status
   */
  async validateDataSources(): Promise<any> {
    const status = {
      overall: 'unknown',
      timestamp: new Date().toISOString(),
      sources: {
        weather: { 
          status: 'unavailable', 
          message: 'No API key configured', 
          url: this.baseUrls.weather,
          responseTime: null as number | null
        },
        marine: { 
          status: 'unavailable', 
          message: 'External API - not implemented', 
          url: this.baseUrls.marine,
          responseTime: null as number | null
        },
        marineTraffic: { 
          status: 'unavailable', 
          message: 'External API - requires subscription', 
          url: this.baseUrls.marineTraffic,
          responseTime: null as number | null
        },
        simulation: { 
          status: 'operational', 
          message: 'Mock data generation available', 
          url: 'internal',
          responseTime: 0 
        }
      }
    };

    // Test OpenWeatherMap API connectivity with retries
    if (process.env.OPENWEATHER_API_KEY && process.env.OPENWEATHER_API_KEY !== 'demo_key') {
      try {
        const startTime = Date.now();
        const response = await this.retryWithBackoff(async () => {
          const apiResponse = await fetch(
            `${this.baseUrls.weather}/weather?lat=38.7223&lon=-9.1393&appid=${process.env.OPENWEATHER_API_KEY}`
          );
          
          // Throw error for non-200 responses to trigger retry
          if (!apiResponse.ok) {
            throw new Error(`HTTP ${apiResponse.status}: ${apiResponse.statusText}`);
          }
          
          return apiResponse;
        }, 2, 500); // 2 retries with 500ms base delay
        
        const responseTime = Date.now() - startTime;
        
        if (response.ok) {
          status.sources.weather = {
            status: 'operational',
            message: 'Connected successfully',
            url: this.baseUrls.weather,
            responseTime
          };
        } else {
          status.sources.weather = {
            status: 'error',
            message: `HTTP ${response.status}: ${response.statusText}`,
            url: this.baseUrls.weather,
            responseTime
          };
        }
      } catch (error) {
        status.sources.weather = {
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown error',
          url: this.baseUrls.weather,
          responseTime: null as number | null
        };
      }
    }

    // Test Marine API (OneCall) connectivity if weather API is working
    if (status.sources.weather.status === 'operational') {
      try {
        const startTime = Date.now();
        const response = await this.retryWithBackoff(async () => {
          const apiResponse = await fetch(
            `${this.baseUrls.weather}/onecall?lat=38.7223&lon=-9.1393&appid=${process.env.OPENWEATHER_API_KEY}&exclude=minutely,alerts`
          );
          
          // Throw error for non-200 responses to trigger retry
          if (!apiResponse.ok) {
            throw new Error(`HTTP ${apiResponse.status}: ${apiResponse.statusText}`);
          }
          
          return apiResponse;
        }, 2, 500); // 2 retries with 500ms base delay
        
        const responseTime = Date.now() - startTime;
        
        if (response.ok) {
          status.sources.marine = {
            status: 'operational',
            message: 'Marine weather data available',
            url: this.baseUrls.weather,
            responseTime
          };
        } else {
          status.sources.marine = {
            status: 'error',
            message: `HTTP ${response.status}: ${response.statusText}`,
            url: this.baseUrls.weather,
            responseTime
          };
        }
      } catch (error) {
        status.sources.marine = {
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown error',
          url: this.baseUrls.weather,
          responseTime: null as number | null
        };
      }
    }

    // Determine overall status
    const operationalCount = Object.values(status.sources).filter(s => s.status === 'operational').length;
    const totalCount = Object.values(status.sources).length;
    
    if (operationalCount === totalCount) {
      status.overall = 'fully_operational';
    } else if (operationalCount >= 1) {
      status.overall = 'partially_operational';
    } else {
      status.overall = 'degraded';
    }

    return status;
  }
}

// Export singleton instance
const dataSourcesService = new DataSourcesService();
export default dataSourcesService;