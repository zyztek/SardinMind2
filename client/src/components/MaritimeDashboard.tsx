import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { formatDistanceToNow } from "date-fns"
import { type Vessel, type SystemAlert, type AiInsight } from "@shared/schema"
import { MaritimeHeader } from "./MaritimeHeader"
import { MaritimeSidebar } from "./MaritimeSidebar"
import { MetricCard } from "./MetricCard"
import { VesselStatus } from "./VesselStatus"
import { NavigationMap } from "./NavigationMap"
import { WeatherWidget } from "./WeatherWidget"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Activity, 
  Gauge, 
  Navigation, 
  Thermometer, 
  Fuel, 
  Battery,
  AlertTriangle,
  CheckCircle,
  Brain,
  TrendingUp,
  Fish,
  Waves
} from "lucide-react"
import { cn } from "@/lib/utils"

interface MaritimeDashboardProps {
  className?: string
}

export function MaritimeDashboard({ className }: MaritimeDashboardProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeSection, setActiveSection] = useState('overview')
  
  const { data: vessels } = useQuery<Vessel[]>({ 
    queryKey: ['/api/vessels'] 
  });
  
  const { data: alerts } = useQuery<SystemAlert[]>({ 
    queryKey: ['/api/alerts'] 
  });

  const { data: insights } = useQuery<AiInsight[]>({ 
    queryKey: ['/api/ai/insights'] 
  });
  
  const systemAlerts = alerts?.map(a => ({
    id: a.id,
    type: a.type,
    message: a.message,
    time: formatDistanceToNow(new Date(a.createdAt)) + ' ago'
  })) || [];
  
  const aiInsights = insights?.map(i => ({ 
    id: i.id, 
    title: i.title, 
    description: i.description,
    confidence: Number(i.confidence),
    action: i.recommendation || 'View'
  })) || [];

  const getAlertVariant = (type: string) => {
    switch (type) {
      case 'warning': return 'destructive'
      case 'success': return 'default'
      default: return 'default'
    }
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-4 w-4" />
      case 'success': return <CheckCircle className="h-4 w-4" />
      default: return <Activity className="h-4 w-4" />
    }
  }

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Engine RPM"
          value={1850}
          unit="rpm"
          icon={Gauge}
          status="good"
          trend={{ value: 2.5, direction: 'up' }}
          subtitle="Operating normally"
        />
        <MetricCard
          title="Vessel Speed"
          value={12.5}
          unit="kts"
          icon={Navigation}
          status="normal"
          trend={{ value: 1.2, direction: 'up' }}
          subtitle="Current speed"
        />
        <MetricCard
          title="Fuel Level"
          value={78}
          unit="%"
          icon={Fuel}
          status="warning"
          trend={{ value: 3.1, direction: 'down' }}
          subtitle="Consumption rate"
        />
        <MetricCard
          title="Water Temp"
          value={18.2}
          unit="°C"
          icon={Thermometer}
          status="good"
          subtitle="Sea surface"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="hover-elevate">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle>AI Maritime Intelligence</CardTitle>
                <Badge variant="default" className="bg-purple-500">AI</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {aiInsights.map((insight) => (
                <div key={insight.id} className="p-4 rounded-lg bg-muted/30 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                    </div>
                    <Badge variant="secondary" className="ml-2">
                      {insight.confidence}% confidence
                    </Badge>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => console.log(`AI action: ${insight.action}`)}
                  >
                    {insight.action}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
          
          <NavigationMap height="h-80" />
        </div>

        <div className="space-y-4">
          <Card className="hover-elevate">
            <CardHeader>
              <CardTitle className="text-sm">System Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {systemAlerts.map((alert) => (
                <Alert key={alert.id} variant={getAlertVariant(alert.type)} className="p-3">
                  <div className="flex items-start gap-2">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1 min-w-0">
                      <AlertDescription className="text-xs">
                        {alert.message}
                      </AlertDescription>
                      <div className="text-xs text-muted-foreground mt-1">{alert.time}</div>
                    </div>
                  </div>
                </Alert>
              ))}
            </CardContent>
          </Card>
          
          <WeatherWidget />
          <VesselStatus />
        </div>
      </div>
    </div>
  )

  const renderContent = () => {
    switch (activeSection) {
      case 'map':
        return <NavigationMap height="h-[calc(100vh-200px)]" className="m-6" />
      case 'analytics':
        return (
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Maritime Analytics</h2>
              <Badge variant="default" className="bg-purple-500">AI Powered</Badge>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="hover-elevate">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Fish className="h-5 w-5" />
                    Fishing Zone Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-6 bg-green-50 dark:bg-green-950 rounded-lg">
                      <div className="text-3xl font-bold text-green-600">85%</div>
                      <div className="text-sm text-muted-foreground">Optimal fishing probability</div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Based on water temperature, current patterns, and historical catch data.
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="hover-elevate">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Waves className="h-5 w-5" />
                    Sea Conditions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-6 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <div className="text-3xl font-bold text-blue-600">Favorable</div>
                      <div className="text-sm text-muted-foreground">Current conditions</div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Wave height 1.2m, wind 15 kts from SW. Conditions suitable for operations.
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )
      default:
        return renderOverview()
    }
  }

  return (
    <div className={cn("h-screen bg-background flex", className)}>
      <MaritimeSidebar 
        isCollapsed={sidebarCollapsed}
        onNavigate={setActiveSection}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <MaritimeHeader 
          onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onEmergencyAlert={() => console.log('Emergency alert activated')}
        />
        
        <main className="flex-1 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}
