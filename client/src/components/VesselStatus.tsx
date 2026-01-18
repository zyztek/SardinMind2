import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Ship, Shield, CheckCircle2 } from "lucide-react"

interface VesselStatusProps {
  className?: string
}

export function VesselStatus({ className }: VesselStatusProps) {
  const systems = [
    { name: 'Propulsion', status: 'optimal' },
    { name: 'Navigation', status: 'optimal' },
    { name: 'Communication', status: 'nominal' },
    { name: 'Sensors', status: 'optimal' },
  ]

  return (
    <Card className={cn("hover-elevate border-none bg-card/50 backdrop-blur-sm", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Ship className="h-4 w-4 text-primary" />
          VESSEL INTEGRITY
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 p-3 bg-primary/5 rounded-lg border border-primary/10">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-primary">HULL STATUS</div>
            <div className="text-sm font-medium">Nominal - No stress detected</div>
          </div>
        </div>

        <div className="space-y-2">
          {systems.map((system) => (
            <div key={system.name} className="flex items-center justify-between p-2 rounded bg-background/40">
              <span className="text-xs font-medium text-muted-foreground">{system.name}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase">{system.status}</span>
                <CheckCircle2 className="h-3 w-3 text-green-500" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
