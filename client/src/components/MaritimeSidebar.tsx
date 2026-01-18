import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Navigation, 
  TrendingUp, 
  Shield, 
  History,
  Info,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface MaritimeSidebarProps {
  isCollapsed: boolean
  onNavigate: (section: string) => void
}

export function MaritimeSidebar({ isCollapsed, onNavigate }: MaritimeSidebarProps) {
  const menuItems = [
    { id: 'overview', label: 'Fleet Overview', icon: LayoutDashboard },
    { id: 'map', label: 'Navigation Map', icon: Navigation },
    { id: 'analytics', label: 'AI Intelligence', icon: TrendingUp },
    { id: 'safety', label: 'Safety & Security', icon: Shield },
    { id: 'history', label: 'Mission History', icon: History },
  ]

  return (
    <aside 
      className={cn(
        "bg-card border-r flex flex-col transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex-1 py-4 flex flex-col gap-2">
        {menuItems.map((item) => (
          <div key={item.id} className="px-3">
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 px-2 hover-elevate",
                isCollapsed && "justify-center px-0"
              )}
              onClick={() => onNavigate(item.id)}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!isCollapsed && <span className="font-medium">{item.label}</span>}
            </Button>
          </div>
        ))}
      </div>

      <div className="p-4 border-t space-y-4">
        <div className={cn(
          "bg-primary/5 rounded-lg p-3 space-y-2",
          isCollapsed && "p-2"
        )}>
          {!isCollapsed && (
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <Info className="h-3 w-3" />
              MISSION STATUS
            </div>
          )}
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            {!isCollapsed && <span className="text-[10px] font-bold">OPERATIONAL</span>}
          </div>
        </div>
      </div>
    </aside>
  )
}
