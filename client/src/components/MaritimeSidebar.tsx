import { MaritimeSidebar } from '../MaritimeSidebar'

export default function MaritimeSidebarExample() {
  return (
    <MaritimeSidebar 
      onNavigate={(section) => console.log(`Navigated to: ${section}`)}
    />
  )
}