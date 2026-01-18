import { MaritimeHeader } from '../MaritimeHeader'

export default function MaritimeHeaderExample() {
  return (
    <MaritimeHeader 
      onMenuToggle={() => console.log('Menu toggled')}
      onEmergencyAlert={() => console.log('Emergency alert triggered')}
    />
  )
}