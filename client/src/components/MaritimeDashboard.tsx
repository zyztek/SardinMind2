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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  Waves,
  Map as MapIcon,
  BarChart3,
  Zap,
  Shield,
  Anchor,
  History,
  Settings,
  Search,
  Wind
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
    time: formatDistanceToNow(new Date(a.createdAt || Date.now())) + ' ago',
    severity: a.severity
  })) || [];
  
  const aiInsights = insights?.map(i => ({ 
    id: i.id, 
    title: i.title, 
    description: i.description,
    confidence: Number(i.confidence),
    action: i.recommendation || 'View'
  })) || [];

  const activeVessel = vessels?.[0];

  const renderOverview = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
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
          value={activeVessel?.speed || "12.5"}
          unit="kts"
          icon={Navigation}
          status="normal"
          trend={{ value: 1.2, direction: 'up' }}
          subtitle="Current speed"
        />
        <MetricCard
          title="Fuel Level"
          value={activeVessel?.fuelLevel || "78"}
          unit="%"
          icon={Fuel}
          status={Number(activeVessel?.fuelLevel) < 20 ? "critical" : "normal"}
          trend={{ value: 3.1, direction: 'down' }}
          subtitle="Consumption rate"
        />
        <MetricCard
          title="Water Temp"
          value="18.2"
          unit="°C"
          icon={Thermometer}
          status="good"
          subtitle="Sea surface"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="hover-elevate border-none bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  <CardTitle>AI Maritime Intelligence</CardTitle>
                </div>
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">OPERATIONAL</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiInsights.length > 0 ? aiInsights.map((insight) => (
                <div key={insight.id} className="p-4 rounded-lg bg-background/40 border border-primary/10 space-y-3">
                  <div className="flex items-start justify-between">
                    <h4 className="font-bold text-sm tracking-tight">{insight.title}</h4>
                    <Badge variant="secondary" className="text-[10px] h-4">
                      {insight.confidence}% MATCH
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{insight.description}</p>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="w-full text-[10px] font-bold h-7 hover-elevate"
                  >
                    {insight.action.toUpperCase()}
                  </Button>
                </div>
              )) : (
                <div className="col-span-2 py-8 text-center text-muted-foreground text-sm italic">
                  Scanning maritime patterns for insights...
                </div>
              )}
            </CardContent>
          </Card>
          
          <NavigationMap height="h-96" />
        </div>

        <div className="space-y-4">
          <Card className="hover-elevate border-none bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-primary" />
                SYSTEM ALERTS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {systemAlerts.length > 0 ? systemAlerts.map((alert) => (
                <div key={alert.id} className={cn(
                  "p-3 rounded-lg border text-xs flex gap-3",
                  alert.severity === 'critical' ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-primary/5 border-primary/10"
                )}>
                  <div className="mt-0.5">
                    {alert.severity === 'critical' ? <AlertTriangle className="h-3 w-3" /> : <Activity className="h-3 w-3" />}
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium leading-tight">{alert.message}</p>
                    <p className="text-[10px] opacity-70">{alert.time}</p>
                  </div>
                </div>
              )) : (
                <div className="py-4 text-center text-muted-foreground text-xs">No active alerts</div>
              )}
            </CardContent>
          </Card>
          
          <WeatherWidget />
          <VesselStatus />

          {/* Feature #21: Predictive Maintenance Module */}
          <Card className="border-none bg-primary/5 border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold text-primary uppercase tracking-widest">Efficiency Analytics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <div className="text-[9px] text-muted-foreground">MISSION COST EST.</div>
                  <div className="text-lg font-bold tracking-tighter">$1,420.50</div>
                </div>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </div>
              <div className="h-1 w-full bg-primary/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[75%] transition-all" />
              </div>
              <div className="flex justify-between text-[9px] font-bold">
                <span className="text-muted-foreground">FUEL BUDGET</span>
                <span className="text-primary">75% USED</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )

  const renderContent = () => {
    switch (activeSection) {
      case 'map':
        return <NavigationMap height="h-[calc(100vh-180px)]" className="m-4" />
      case 'analytics':
        return (
          <div className="p-6 space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Mission Intelligence</h2>
                  <p className="text-sm text-muted-foreground font-medium">Predictive data for optimized fleet operations.</p>
                </div>
              </div>
              <Badge variant="outline" className="gap-2 px-3 py-1 bg-primary/5 border-primary/20">
                <Zap className="h-3 w-3 text-yellow-500 fill-yellow-500" /> AI ACTIVE
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="hover-elevate border-none bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Fish className="h-4 w-4 text-primary" /> Fishing Zone Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                  <div className="text-4xl font-black text-primary">85%</div>
                  <p className="text-xs text-muted-foreground">OPTIMAL PROBABILITY</p>
                  <p className="text-[10px] leading-relaxed">High confidence match based on SST (18.4°C) and chlorophyll levels in Sector B-12.</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate border-none bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Wind className="h-4 w-4 text-primary" /> Operational Window
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                  <div className="text-4xl font-black text-green-500">STABLE</div>
                  <p className="text-xs text-muted-foreground">FAVORABLE CONDITIONS</p>
                  <p className="text-[10px] leading-relaxed">Wave height &lt; 1.5m for next 18h. Safe for all deck operations and transport.</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate border-none bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Anchor className="h-4 w-4 text-primary" /> Station Keeping
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                  <div className="text-4xl font-black text-blue-500">EXCELLENT</div>
                  <p className="text-xs text-muted-foreground">LOW DRIFT COEFFICIENT</p>
                  <p className="text-[10px] leading-relaxed">Estimated drift &lt; 0.2nm/h. Anchor watch (Feature #5) calibrated and active.</p>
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
    <div className={cn("h-screen bg-background flex w-full", className)}>
      <MaritimeSidebar 
        isCollapsed={sidebarCollapsed}
        onNavigate={setActiveSection}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <MaritimeHeader 
          onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onEmergencyAlert={() => console.log('Emergency alert activated')}
        />
        
        <Tabs value={activeSection} onValueChange={setActiveSection} className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto custom-scrollbar">
             {renderContent()}
          </main>
        </Tabs>
      </div>
    </div>
  )
}
