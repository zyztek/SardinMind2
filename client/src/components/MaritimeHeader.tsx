import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Ship, 
  MapPin, 
  Navigation, 
  AlertTriangle, 
  Wifi, 
  WifiOff,
  Menu,
  Bell,
  Settings,
  User,
  LogOut
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface MaritimeHeaderProps {
  onMenuToggle?: () => void
  onEmergencyAlert?: () => void
}

export function MaritimeHeader({ onMenuToggle, onEmergencyAlert }: MaritimeHeaderProps) {
  const [isOnline, setIsOnline] = useState(true)
  
  // TODO: Remove mock data - replace with real vessel/user data
  const vesselData = {
    name: "MV Sardin Explorer",
    position: { lat: 37.7749, lng: -122.4194 },
    speed: 12.5,
    heading: 45
  }
  
  const currentUser = {
    name: "Captain Rodriguez",
    role: "Captain",
    avatar: "/avatars/captain.jpg"
  }

  return (
    <header className="flex items-center justify-between h-16 px-4 bg-card border-b border-card-border">
      {/* Left side - Navigation and vessel info */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            console.log('Menu toggle triggered')
            onMenuToggle?.()
          }}
          data-testid="button-menu-toggle"
        >
          <Menu className="h-5 w-5" />
        </Button>
        
        <div className="flex items-center gap-3">
          <Ship className="h-6 w-6 text-primary" />
          <div className="hidden sm:block">
            <h1 className="text-lg font-semibold text-foreground">{vesselData.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>{vesselData.position.lat.toFixed(4)}°, {vesselData.position.lng.toFixed(4)}°</span>
            </div>
          </div>
        </div>
      </div>

      {/* Center - Quick status indicators */}
      <div className="hidden md:flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Navigation className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-mono">{vesselData.heading.toString().padStart(3, '0')}°</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono">{vesselData.speed} kts</span>
        </div>
        
        <Badge variant={isOnline ? "default" : "destructive"} className="gap-1">
          {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          {isOnline ? "Online" : "Offline"}
        </Badge>
      </div>

      {/* Right side - Actions and user menu */}
      <div className="flex items-center gap-2">
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            console.log('Emergency alert triggered')
            onEmergencyAlert?.()
          }}
          data-testid="button-emergency-alert"
          className="hidden sm:flex"
        >
          <AlertTriangle className="h-4 w-4 mr-1" />
          Emergency
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={() => console.log('Notifications opened')}
          data-testid="button-notifications"
        >
          <Bell className="h-5 w-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="button-user-menu">
              <Avatar className="h-8 w-8">
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                <AvatarFallback>{currentUser.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                <p className="text-xs leading-none text-muted-foreground">{currentUser.role}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => console.log('Profile clicked')} data-testid="menu-profile">
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => console.log('Settings clicked')} data-testid="menu-settings">
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => console.log('Logout clicked')} 
              data-testid="menu-logout"
              className="text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}