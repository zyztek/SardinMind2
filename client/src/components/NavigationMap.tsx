import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Map, 
  Navigation, 
  Plus, 
  Minus, 
  Crosshair, 
  MapPin, 
  Route,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Waypoint {
  id: string
  name: string
  lat: number
  lng: number
  type: 'destination' | 'waypoint' | 'hazard' | 'anchor'
}

interface NavigationMapProps {
  className?: string
  height?: string
}

export function NavigationMap({ className, height = "h-96" }: NavigationMapProps) {
  const [zoomLevel, setZoomLevel] = useState(10)
  const [showLayers, setShowLayers] = useState(true)
  const [selectedWaypoint, setSelectedWaypoint] = useState<string | null>(null)
  
  // TODO: Remove mock data - replace with real GPS and waypoint data
  const currentPosition = { lat: 37.7749, lng: -122.4194 }
  const vesselHeading = 45
  
  const waypoints: Waypoint[] = [
    { id: '1', name: 'Fishing Zone Alpha', lat: 37.8049, lng: -122.4594, type: 'destination' },
    { id: '2', name: 'Waypoint 1', lat: 37.7849, lng: -122.4394, type: 'waypoint' },
    { id: '3', name: 'Navigation Hazard', lat: 37.7649, lng: -122.4094, type: 'hazard' },
    { id: '4', name: 'Anchor Point', lat: 37.7549, lng: -122.3894, type: 'anchor' }
  ]

  const getWaypointColor = (type: Waypoint['type']) => {
    switch (type) {
      case 'destination': return 'bg-green-500'
      case 'waypoint': return 'bg-blue-500'
      case 'hazard': return 'bg-red-500'
      case 'anchor': return 'bg-yellow-500'
      default: return 'bg-gray-500'
    }
  }

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 1, 18))
    console.log('Zoomed in to level:', zoomLevel + 1)
  }

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 1, 1))
    console.log('Zoomed out to level:', zoomLevel - 1)
  }

  const handleWaypointClick = (waypoint: Waypoint) => {
    setSelectedWaypoint(waypoint.id === selectedWaypoint ? null : waypoint.id)
    console.log('Selected waypoint:', waypoint.name)
  }

  return (
    <Card className={cn("hover-elevate", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Map className="h-5 w-5 text-primary" />
            <CardTitle>Navigation Chart</CardTitle>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              Zoom: {zoomLevel}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowLayers(!showLayers)
                console.log('Layers toggled:', !showLayers)
              }}
              data-testid="button-toggle-layers"
            >
              <Layers className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => console.log('Map maximized')}
              data-testid="button-maximize-map"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className={cn("relative bg-blue-50 dark:bg-blue-950 overflow-hidden", height)}>
          {/* Mock map background with grid */}
          <div className="absolute inset-0 opacity-20">
            <svg width="100%" height="100%" className="text-blue-300">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          
          {/* Current vessel position */}
          <div 
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            style={{ transform: `translate(-50%, -50%) rotate(${vesselHeading}deg)` }}
            data-testid="vessel-position"
          >
            <div className="relative">
              <Navigation className="h-6 w-6 text-primary" />
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                <Badge variant="default" className="text-xs">
                  MV Sardin Explorer
                </Badge>
              </div>
            </div>
          </div>
          
          {/* Waypoints */}
          {waypoints.map((waypoint, index) => {
            const x = 20 + (index * 80) + (Math.sin(index) * 40)
            const y = 30 + (index * 50) + (Math.cos(index) * 30)
            const isSelected = selectedWaypoint === waypoint.id
            
            return (
              <div
                key={waypoint.id}
                className={cn(
                  "absolute cursor-pointer transition-all duration-200 hover:scale-110",
                  isSelected && "scale-125"
                )}
                style={{ left: `${x}%`, top: `${y}%` }}
                onClick={() => handleWaypointClick(waypoint)}
                data-testid={`waypoint-${waypoint.id}`}
              >
                <div className={cn(
                  "w-4 h-4 rounded-full border-2 border-white shadow-lg",
                  getWaypointColor(waypoint.type)
                )} />
                {isSelected && (
                  <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                    <div className="bg-card border border-border rounded-md px-2 py-1 shadow-lg">
                      <div className="text-xs font-medium">{waypoint.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {waypoint.lat.toFixed(4)}°, {waypoint.lng.toFixed(4)}°
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          
          {/* Route line (mock) */}
          <svg className="absolute inset-0 pointer-events-none">
            <path
              d="M 50% 50% L 20% 30% L 100% 80% L 180% 130%"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="5,5"
              fill="none"
              className="text-primary opacity-60"
            />
          </svg>
          
          {/* Map controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <Button
              variant="secondary"
              size="icon"
              onClick={handleZoomIn}
              data-testid="button-zoom-in"
              className="h-8 w-8"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={handleZoomOut}
              data-testid="button-zoom-out"
              className="h-8 w-8"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => console.log('Centered on vessel')}
              data-testid="button-center-vessel"
              className="h-8 w-8"
            >
              <Crosshair className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Position info */}
          <div className="absolute bottom-4 left-4">
            <div className="bg-card/90 backdrop-blur-sm border border-border rounded-md px-3 py-2">
              <div className="text-xs text-muted-foreground">Current Position</div>
              <div className="font-mono text-sm">
                {currentPosition.lat.toFixed(6)}°N, {Math.abs(currentPosition.lng).toFixed(6)}°W
              </div>
            </div>
          </div>
          
          {/* Layer controls */}
          {showLayers && (
            <div className="absolute bottom-4 right-4">
              <div className="bg-card/90 backdrop-blur-sm border border-border rounded-md p-3">
                <div className="text-xs font-medium mb-2">Map Layers</div>
                <div className="space-y-1">
                  {[
                    { name: 'Depth Chart', active: true },
                    { name: 'Weather', active: false },
                    { name: 'Traffic', active: true },
                    { name: 'Fishing Zones', active: false }
                  ].map((layer, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        checked={layer.active} 
                        onChange={() => console.log(`Layer ${layer.name} toggled`)}
                        className="w-3 h-3"
                        data-testid={`layer-${layer.name.toLowerCase().replace(/\s+/g, '-')}`}
                      />
                      <span className="text-xs">{layer.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Map footer with actions */}
        <div className="border-t border-border p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Route className="h-4 w-4" />
              <span>{waypoints.length} waypoints on route</span>
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => console.log('Add waypoint mode activated')}
                data-testid="button-add-waypoint"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Waypoint
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => console.log('Route planning opened')}
                data-testid="button-plan-route"
              >
                <Route className="h-4 w-4 mr-1" />
                Plan Route
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}