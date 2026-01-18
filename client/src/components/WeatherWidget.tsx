import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Cloud, Wind, Waves, Thermometer, Droplets, Eye } from "lucide-react"

interface WeatherWidgetProps {
  className?: string
}

export function WeatherWidget({ className }: WeatherWidgetProps) {
  const weatherMetrics = [
    { label: 'Wind', value: '12', unit: 'kts', icon: Wind, color: 'text-blue-400' },
    { label: 'Swell', value: '1.2', unit: 'm', icon: Waves, color: 'text-indigo-400' },
    { label: 'Temp', value: '18.5', unit: '°C', icon: Thermometer, color: 'text-orange-400' },
    { label: 'Humidity', value: '78', unit: '%', icon: Droplets, color: 'text-cyan-400' },
    { label: 'Visibility', value: '8', unit: 'nm', icon: Eye, color: 'text-emerald-400' },
  ]

  return (
    <Card className={cn("hover-elevate border-none bg-card/50 backdrop-blur-sm", className)}>
      <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Cloud className="h-4 w-4 text-primary" />
          MARINE WEATHER
        </CardTitle>
        <Badge variant="outline" className="h-5 text-[9px] bg-primary/5">LAST SYNC: 2M AGO</Badge>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {weatherMetrics.map((metric) => (
            <div key={metric.label} className="p-2.5 rounded-lg bg-background/40 flex items-center gap-3 border border-border/5">
              <metric.icon className={cn("h-4 w-4 shrink-0", metric.color)} />
              <div className="min-w-0">
                <div className="text-[9px] font-bold text-muted-foreground uppercase leading-none mb-1">{metric.label}</div>
                <div className="flex items-baseline gap-0.5">
                  <span className="text-sm font-bold tracking-tight">{metric.value}</span>
                  <span className="text-[9px] text-muted-foreground font-medium">{metric.unit}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
