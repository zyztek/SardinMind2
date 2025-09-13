import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Ship, 
  Battery, 
  Gauge, 
  Fuel, 
  Navigation, 
  Anchor,
  Cog,
  CircleDot
} from "lucide-react"
import { cn } from "@/lib/utils"

interface SystemStatus {
  name: string
  status: 'operational' | 'warning' | 'critical' | 'offline'
  value?: number
  unit?: string
  details?: string
}

interface VesselStatusProps {
  className?: string
}

export function VesselStatus({ className }: VesselStatusProps) {
  // TODO: Remove mock data - replace with real vessel system data
  const vesselInfo = {
    name: "MV Sardin Explorer",
    type: "Research Vessel",
    status: "At Sea",
    position: {
      lat: 37.7749,
      lng: -122.4194,
      heading: 45,
      speed: 12.5
    }
  }

  const systemStatuses: SystemStatus[] = [
    { name: "Main Engine", status: "operational", value: 85, unit: "%", details: "Running smoothly" },
    { name: "Generator", status: "operational", value: 92, unit: "%", details: "Load within limits" },
    { name: "Navigation", status: "operational", details: "GPS active, 12 satellites" },
    { name: "Communications", status: "warning", details: "Weak signal strength" },
    { name: "Fuel System", status: "operational", value: 78, unit: "%", details: "Consumption normal" },
    { name: "Electrical", status: "operational", value: 95, unit: "%", details: "All systems powered" }
  ]

  const getStatusColor = (status: SystemStatus['status']) => {
    switch (status) {
      case 'operational': return 'text-green-500'
      case 'warning': return 'text-yellow-500'
      case 'critical': return 'text-red-500'
      case 'offline': return 'text-gray-500'
      default: return 'text-muted-foreground'
    }
  }

  const getStatusBadge = (status: SystemStatus['status']) => {
    switch (status) {
      case 'operational': return <Badge variant="default" className="bg-green-500 text-white">Operational</Badge>
      case 'warning': return <Badge variant="destructive" className="bg-yellow-500 text-white">Warning</Badge>
      case 'critical': return <Badge variant="destructive">Critical</Badge>
      case 'offline': return <Badge variant="secondary">Offline</Badge>
      default: return null
    }
  }

  return (
    <Card className={cn("hover-elevate", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Ship className="h-6 w-6 text-primary" />
            <div>
              <CardTitle className="text-lg">{vesselInfo.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{vesselInfo.type}</p>
            </div>
          </div>
          <Badge variant="default" data-testid="vessel-status">{vesselInfo.status}</Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Position and Navigation */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Position</span>
            </div>
            <div className="font-mono text-sm">
              <div>{vesselInfo.position.lat.toFixed(6)}°N</div>
              <div>{Math.abs(vesselInfo.position.lng).toFixed(6)}°W</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Course & Speed</span>
            </div>
            <div className="font-mono text-sm">
              <div>{vesselInfo.position.heading.toString().padStart(3, '0')}° True</div>
              <div>{vesselInfo.position.speed} knots</div>
            </div>
          </div>
        </div>

        {/* System Status Overview */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Cog className="h-4 w-4" />
            System Status
          </h4>
          
          <div className="space-y-3">
            {systemStatuses.map((system, index) => (
              <div 
                key={system.name} 
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover-elevate"
                data-testid={`system-${system.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="flex items-center gap-3">
                  <CircleDot className={cn("h-3 w-3", getStatusColor(system.status))} />
                  <div>
                    <div className="font-medium text-sm">{system.name}</div>
                    <div className="text-xs text-muted-foreground">{system.details}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  {system.value && (
                    <div className="text-right">
                      <div className="font-mono text-sm">
                        {system.value}{system.unit}
                      </div>
                      <Progress value={system.value} className="w-20 h-2" />
                    </div>
                  )}
                  {getStatusBadge(system.status)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 pt-2">
          <button 
            className="flex-1 px-3 py-2 text-xs bg-primary text-primary-foreground rounded-md hover-elevate"
            onClick={() => console.log('System diagnostics opened')}
            data-testid="button-diagnostics"
          >
            Run Diagnostics
          </button>
          <button 
            className="flex-1 px-3 py-2 text-xs bg-secondary text-secondary-foreground rounded-md hover-elevate"
            onClick={() => console.log('System report generated')}
            data-testid="button-generate-report"
          >
            Generate Report
          </button>
        </div>
      </CardContent>
    </Card>
  )
}