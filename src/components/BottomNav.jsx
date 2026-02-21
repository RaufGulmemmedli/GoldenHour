import { Home, Activity, MapPin, Shield, Building2 } from 'lucide-react'
import { useEmergencyStore } from '../store/emergencyStore'

const navItems = [
  { id: 'home', icon: Home, label: 'Ana Səhifə' },
  { id: 'vitals', icon: Activity, label: 'Vitals' },
  { id: 'tracking', icon: MapPin, label: 'Xəritə' },
  { id: 'responder', icon: Shield, label: 'Responder' },
  { id: 'hospital', icon: Building2, label: 'Xəstəxana' },
]

export default function BottomNav() {
  const { currentView, setView, isEmergencyActive } = useEmergencyStore()

  return (
    <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ id, icon: Icon, label }) => {
          const active = currentView === id
          return (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 ${
                active
                  ? 'text-red-400 bg-red-950/40'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
              {id === 'home' && isEmergencyActive && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
