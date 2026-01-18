import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type LucideIcon, TrendingUp, TrendingDown } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  icon: LucideIcon
  status?: 'good' | 'normal' | 'warning' | 'critical'
  trend?: {
    value: number
    direction: 'up' | 'down'
  }
  subtitle?: string
  className?: string
}

export function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  status = 'normal',
  trend,
  subtitle,
  className
}: MetricCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-500'
      case 'warning': return 'text-yellow-500'
      case 'critical': return 'text-destructive'
      default: return 'text-primary'
    }
  }

  return (
    <Card className={cn("hover-elevate overflow-hidden border-none bg-card/50 backdrop-blur-sm", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className={cn("h-4 w-4", getStatusColor(status))} />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-1">
          <div className="text-2xl font-bold tracking-tight">{value}</div>
          {unit && <div className="text-xs font-medium text-muted-foreground">{unit}</div>}
        </div>
        
        {(trend || subtitle) && (
          <div className="flex items-center gap-2 mt-1">
            {trend && (
              <Badge variant="outline" className={cn(
                "h-5 px-1 text-[10px] gap-0.5 border-none bg-primary/5",
                trend.direction === 'up' ? "text-green-500" : "text-destructive"
              )}>
                {trend.direction === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {trend.value}%
              </Badge>
            )}
            {subtitle && (
              <p className="text-[10px] text-muted-foreground truncate">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
