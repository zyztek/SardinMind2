import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  icon: LucideIcon
  trend?: {
    value: number
    direction: 'up' | 'down' | 'stable'
  }
  status?: 'normal' | 'warning' | 'critical' | 'good'
  subtitle?: string
  className?: string
}

export function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  status = 'normal',
  subtitle,
  className
}: MetricCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'good': return 'text-green-500'
      case 'warning': return 'text-yellow-500'
      case 'critical': return 'text-red-500'
      default: return 'text-muted-foreground'
    }
  }

  const getTrendColor = () => {
    if (!trend) return ''
    switch (trend.direction) {
      case 'up': return 'text-green-500'
      case 'down': return 'text-red-500'
      default: return 'text-muted-foreground'
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case 'good': return <Badge variant="default" className="bg-green-500 text-white">Good</Badge>
      case 'warning': return <Badge variant="destructive" className="bg-yellow-500 text-white">Warning</Badge>
      case 'critical': return <Badge variant="destructive">Critical</Badge>
      default: return null
    }
  }

  return (
    <Card className={cn("hover-elevate", className)} data-testid={`metric-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center gap-2">
          {getStatusBadge()}
          <Icon className={cn("h-4 w-4", getStatusColor())} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-2xl font-bold font-mono" data-testid={`value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {value}
          </div>
          {unit && (
            <span className="text-sm text-muted-foreground">{unit}</span>
          )}
        </div>
        
        <div className="flex items-center justify-between mt-2">
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
          
          {trend && (
            <div className={cn("text-xs flex items-center gap-1", getTrendColor())}>
              <span>
                {trend.direction === 'up' ? '↗' : trend.direction === 'down' ? '↘' : '→'}
                {Math.abs(trend.value)}%
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}