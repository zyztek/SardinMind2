import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Cloud, 
  CloudRain, 
  Sun, 
  Wind, 
  Thermometer, 
  Eye, 
  Waves,
  Compass,
  ArrowUp,
  ArrowDown,
  RefreshCw
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface WeatherData {
  temperature: number
  humidity: number
  windSpeed: number
  windDirection: number
  visibility: number
  waveHeight: number
  pressure: number
  condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy'
}

interface WeatherWidgetProps {
  className?: string
}

export function WeatherWidget({ className }: WeatherWidgetProps) {
  // TODO: Remove mock data - replace with real weather API data
  const weatherData: WeatherData = {
    temperature: 18.2,
    humidity: 76,
    windSpeed: 15.3,
    windDirection: 230,
    visibility: 8.5,
    waveHeight: 1.2,
    pressure: 1013.2,
    condition: 'cloudy'
  }

  const forecast = [
    { time: '06:00', temp: 17, condition: 'cloudy', wind: 12 },
    { time: '12:00', temp: 20, condition: 'sunny', wind: 18 },
    { time: '18:00', temp: 19, condition: 'rainy', wind: 22 },
    { time: '00:00', temp: 16, condition: 'cloudy', wind: 16 }
  ]

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny': return <Sun className="h-5 w-5 text-yellow-500" />
      case 'cloudy': return <Cloud className="h-5 w-5 text-gray-500" />
      case 'rainy': return <CloudRain className="h-5 w-5 text-blue-500" />
      default: return <Cloud className="h-5 w-5 text-gray-500" />
    }
  }

  const getWindDirectionText = (degrees: number) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
    const index = Math.round(degrees / 22.5) % 16
    return directions[index]
  }

  return (
    <Card className={cn("hover-elevate", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getWeatherIcon(weatherData.condition)}
            <CardTitle>Weather Conditions</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => console.log('Weather data refreshed')}
            data-testid="button-refresh-weather"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Current conditions */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Temperature</span>
              </div>
              <span className="font-mono text-lg">{weatherData.temperature}°C</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Wind</span>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm">{weatherData.windSpeed} kts</div>
                <div className="text-xs text-muted-foreground">{getWindDirectionText(weatherData.windDirection)}</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Visibility</span>
              </div>
              <span className="font-mono text-sm">{weatherData.visibility} nm</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Waves className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Wave Height</span>
              </div>
              <span className="font-mono text-sm">{weatherData.waveHeight} m</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Humidity</span>
              <div className="text-right">
                <span className="font-mono text-sm">{weatherData.humidity}%</span>
                <Progress value={weatherData.humidity} className="w-16 h-2 mt-1" />
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Pressure</span>
              <span className="font-mono text-sm">{weatherData.pressure} hPa</span>
            </div>
          </div>
        </div>

        {/* Wind direction compass */}
        <div className="flex justify-center">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 rounded-full border-2 border-border flex items-center justify-center">
              <Compass className="h-12 w-12 text-muted-foreground" />
            </div>
            <div 
              className="absolute top-1 left-1/2 w-1 h-8 bg-primary rounded-full transform -translate-x-1/2 origin-bottom"
              style={{ transform: `translateX(-50%) rotate(${weatherData.windDirection}deg)` }}
            />
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 text-xs font-mono">
              {weatherData.windDirection}°
            </div>
          </div>
        </div>

        {/* Forecast */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">24-Hour Forecast</h4>
          <div className="grid grid-cols-4 gap-3">
            {forecast.map((item, index) => (
              <div 
                key={index} 
                className="text-center p-2 rounded-lg bg-muted/30 hover-elevate"
                data-testid={`forecast-${index}`}
              >
                <div className="text-xs text-muted-foreground mb-1">{item.time}</div>
                <div className="flex justify-center mb-1">
                  {getWeatherIcon(item.condition)}
                </div>
                <div className="font-mono text-sm mb-1">{item.temp}°</div>
                <div className="text-xs text-muted-foreground">{item.wind} kts</div>
              </div>
            ))}
          </div>
        </div>

        {/* Weather alerts */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="destructive" className="bg-yellow-500">
              Small Craft Advisory
            </Badge>
            <span className="text-xs text-muted-foreground">Winds 15-25 kts expected</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}