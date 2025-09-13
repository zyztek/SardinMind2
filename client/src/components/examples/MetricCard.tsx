import { MetricCard } from '../MetricCard'
import { Gauge, Activity, Navigation, Thermometer } from 'lucide-react'

export default function MetricCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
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
        icon={Activity}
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
  )
}