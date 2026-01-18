import { 
  Bell, 
  Menu, 
  ShieldAlert, 
  Settings, 
  User as UserIcon,
  Wifi,
  WifiOff,
  Cloud
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useQuery } from "@tanstack/react-query"
import { type SystemAlert } from "@shared/schema"

interface MaritimeHeaderProps {
  onMenuToggle: () => void
  onEmergencyAlert: () => void
}

export function MaritimeHeader({ onMenuToggle, onEmergencyAlert }: MaritimeHeaderProps) {
  const isOnline = true; // TODO: Connect to real online status
  
  const { data: alerts } = useQuery<SystemAlert[]>({
    queryKey: ['/api/alerts']
  });

  const unreadAlerts = alerts?.filter(a => !a.acknowledged).length || 0;

  return (
    <header className="h-16 border-b bg-card px-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onMenuToggle} className="hover-elevate">
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex flex-col">
          <h1 className="text-lg font-bold tracking-tight">SARDIN-AI</h1>
          <div className="flex items-center gap-1.5">
            {isOnline ? (
              <Badge variant="outline" className="h-4 px-1 text-[10px] gap-1 border-green-500/50 text-green-500">
                <Wifi className="h-2.5 w-2.5" /> ONLINE
              </Badge>
            ) : (
              <Badge variant="outline" className="h-4 px-1 text-[10px] gap-1 border-destructive/50 text-destructive">
                <WifiOff className="h-2.5 w-2.5" /> OFFLINE
              </Badge>
            )}
            <Badge variant="outline" className="h-4 px-1 text-[10px] gap-1 border-blue-500/50 text-blue-500">
              <Cloud className="h-2.5 w-2.5" /> WEATHER SYNCED
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button 
          variant="destructive" 
          size="sm" 
          className="h-9 gap-2 font-bold active-elevate-2 animate-pulse"
          onClick={onEmergencyAlert}
        >
          <ShieldAlert className="h-4 w-4" />
          EMERGENCY
        </Button>

        <div className="h-8 w-px bg-border mx-2" />

        <Button variant="ghost" size="icon" className="relative hover-elevate">
          <Bell className="h-5 w-5" />
          {unreadAlerts > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-destructive rounded-full" />
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-0 h-9 w-9 rounded-full hover-elevate">
              <Avatar className="h-9 w-9">
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary/10 text-primary">OP</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Maritime Operator</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2">
              <UserIcon className="h-4 w-4" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2">
              <Settings className="h-4 w-4" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive gap-2 font-medium">
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
