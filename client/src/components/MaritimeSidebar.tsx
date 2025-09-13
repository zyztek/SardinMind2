import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { 
  BarChart3,
  Map,
  Navigation,
  Settings,
  Activity,
  FileText,
  TestTube,
  Home,
  Ship,
  Waves,
  Compass,
  Anchor,
  ChevronRight,
  Gauge
} from "lucide-react"
import { cn } from "@/lib/utils"

interface MaritimeSidebarProps {
  isCollapsed?: boolean
  onNavigate?: (section: string) => void
}

interface NavigationItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  children?: NavigationItem[]
}

export function MaritimeSidebar({ isCollapsed = false, onNavigate }: MaritimeSidebarProps) {
  const [activeSection, setActiveSection] = useState('overview')
  const [expandedSections, setExpandedSections] = useState<string[]>(['navigation'])
  
  // TODO: Remove mock data - replace with real navigation structure
  const navigationItems: NavigationItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: Home,
      badge: '3'
    },
    {
      id: 'navigation',
      label: 'Navigation',
      icon: Navigation,
      children: [
        { id: 'map', label: 'Interactive Map', icon: Map },
        { id: 'compass', label: 'Compass', icon: Compass },
        { id: 'waypoints', label: 'Waypoints', icon: Anchor, badge: '12' }
      ]
    },
    {
      id: 'vessel',
      label: 'Vessel Systems',
      icon: Ship,
      children: [
        { id: 'engine', label: 'Engine Status', icon: Gauge },
        { id: 'sensors', label: 'Sensors', icon: Activity, badge: 'Live' }
      ]
    },
    {
      id: 'environment',
      label: 'Environment',
      icon: Waves,
      children: [
        { id: 'weather', label: 'Weather', icon: Activity },
        { id: 'sea-conditions', label: 'Sea Conditions', icon: Waves }
      ]
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      badge: 'AI'
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: FileText
    },
    {
      id: 'testing',
      label: 'System Tests',
      icon: TestTube
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings
    }
  ]

  const handleItemClick = (item: NavigationItem) => {
    if (item.children) {
      setExpandedSections(prev => 
        prev.includes(item.id) 
          ? prev.filter(id => id !== item.id)
          : [...prev, item.id]
      )
    } else {
      setActiveSection(item.id)
      onNavigate?.(item.id)
      console.log(`Navigated to: ${item.label}`)
    }
  }

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const isActive = activeSection === item.id
    const isExpanded = expandedSections.includes(item.id)
    const hasChildren = item.children && item.children.length > 0
    
    return (
      <div key={item.id}>
        <Button
          variant={isActive ? "default" : "ghost"}
          className={cn(
            "w-full justify-start gap-3 h-10",
            level > 0 && "ml-6 h-8",
            isCollapsed && "px-2"
          )}
          onClick={() => handleItemClick(item)}
          data-testid={`nav-${item.id}`}
        >
          <item.icon className={cn("h-4 w-4", isActive && "text-primary-foreground")} />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <Badge 
                  variant={item.badge === 'Live' || item.badge === 'AI' ? "default" : "secondary"}
                  className="text-xs"
                >
                  {item.badge}
                </Badge>
              )}
              {hasChildren && (
                <ChevronRight 
                  className={cn(
                    "h-4 w-4 transition-transform",
                    isExpanded && "rotate-90"
                  )} 
                />
              )}
            </>
          )}
        </Button>
        
        {hasChildren && isExpanded && !isCollapsed && (
          <div className="mt-1 space-y-1">
            {item.children!.map(child => renderNavigationItem(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={cn(
      "bg-sidebar border-r border-sidebar-border transition-all duration-300",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
            <Ship className="h-5 w-5 text-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div>
              <div className="font-semibold text-sidebar-foreground">SARDIN-AI</div>
              <div className="text-xs text-muted-foreground">Maritime Intelligence</div>
            </div>
          )}
        </div>
      </div>
      
      <ScrollArea className="flex-1 px-3 pb-6">
        <div className="space-y-2">
          {navigationItems.map(item => renderNavigationItem(item))}
        </div>
      </ScrollArea>
    </div>
  )
}