import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { MapPin, Compass, Anchor } from "lucide-react"

interface NavigationMapProps {
  height?: string
  className?: string
}

export function NavigationMap({ height = "h-64", className }: NavigationMapProps) {
  return (
    <Card className={cn("hover-elevate overflow-hidden border-none bg-card/50 backdrop-blur-sm", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          NAVIGATION MAP
        </CardTitle>
        <div className="flex gap-2">
          <Badge variant="outline" className="h-6 gap-1 bg-primary/5">
            <Compass className="h-3 w-3" /> 42° 21' N
          </Badge>
          <Badge variant="outline" className="h-6 gap-1 bg-primary/5">
            <Compass className="h-3 w-3" /> 71° 03' W
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className={cn(
          "w-full bg-slate-900/50 flex items-center justify-center relative",
          height
        )}>
          {/* Mock Map Background */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="w-full h-full border-[0.5px] border-primary/20 grid grid-cols-12 grid-rows-12">
              {Array.from({ length: 144 }).map((_, i) => (
                <div key={i} className="border-[0.5px] border-primary/10" />
              ))}
            </div>
          </div>
          
          <div className="text-center z-10 space-y-4">
            <Anchor className="h-12 w-12 text-primary/40 mx-auto animate-pulse" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-primary/60">LIVE TRACKING ACTIVE</p>
              <p className="text-[10px] text-muted-foreground">Chart: NA-8821 | Datum: WGS84</p>
            </div>
          </div>
          
          {/* Mock Vessel Icon */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
              <div className="h-4 w-4 bg-primary rotate-45 rounded-sm border-2 border-background shadow-lg relative z-10" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
