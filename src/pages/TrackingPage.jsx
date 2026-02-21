import { useState, useEffect, useRef } from 'react'
import { Navigation, Clock, Phone, MessageSquare, ChevronUp, ChevronDown, MapPin, Ambulance, Shield, Building2 } from 'lucide-react'
import { useEmergencyStore } from '../store/emergencyStore'

const RESPONDER_PINS = [
  { id: 1, name: 'Dr. Əli Hüseynov', role: 'Həkim', emoji: '👨‍⚕️', x: 52, y: 44, color: '#22c55e' },
  { id: 2, name: 'Feldşer Aytən', role: 'Feldşer', emoji: '👩‍⚕️', x: 65, y: 58, color: '#3b82f6' },
  { id: 3, name: 'Tibb Bacısı Nigar', role: 'Tibb Bacısı', emoji: '👩‍⚕️', x: 38, y: 62, color: '#a855f7' },
]

const RESOURCES = [
  { emoji: '🚑', label: 'Ambulans', x: 82, y: 30, color: '#ef4444' },
  { emoji: '🏥', label: 'Xəstəxana', x: 20, y: 25, color: '#3b82f6' },
  { emoji: '💊', label: 'Eczaçı', x: 75, y: 70, color: '#a855f7' },
]

export default function TrackingPage() {
  const { responders, isEmergencyActive, incident } = useEmergencyStore()
  const [pinPositions, setPinPositions] = useState(RESPONDER_PINS)
  const [selectedPin, setSelectedPin] = useState(null)
  const [expanded, setExpanded] = useState(true)
  const animRef = useRef(null)

  useEffect(() => {
    if (!isEmergencyActive) return
    const move = () => {
      setPinPositions(prev => prev.map(p => ({
        ...p,
        x: Math.max(5, Math.min(90, p.x + (Math.random() - 0.5) * 2)),
        y: Math.max(5, Math.min(85, p.y + (Math.random() - 0.5) * 2)),
      })))
    }
    animRef.current = setInterval(move, 1500)
    return () => clearInterval(animRef.current)
  }, [isEmergencyActive])

  return (
    <div className="flex flex-col min-h-screen pb-20">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-lg font-bold text-white">Canlı Xəritə</h1>
        <p className="text-xs text-gray-500">Real-time GPS izləmə</p>
      </div>

      {/* Map Simulation */}
      <div className="relative mx-4 rounded-2xl overflow-hidden border border-gray-800/50 mb-4" style={{ height: 320 }}>
        <MapBackground />

        {/* Patient Pin */}
        <div
          className="absolute z-20 flex flex-col items-center"
          style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
        >
          <div className="relative">
            <div className="absolute inset-0 w-8 h-8 bg-red-500/30 rounded-full animate-ping" style={{ transform: 'scale(2)' }} />
            <div className="w-8 h-8 bg-red-600 rounded-full border-2 border-white flex items-center justify-center z-10 relative">
              <span className="text-sm">🆘</span>
            </div>
          </div>
          <div className="bg-red-600/90 text-white text-[10px] px-1.5 py-0.5 rounded mt-1 whitespace-nowrap">
            Xəstə
          </div>
        </div>

        {/* Radius Circles */}
        {isEmergencyActive && (
          <>
            <div className="absolute rounded-full border border-green-500/20 bg-green-500/5"
              style={{ width: '25%', height: '35%', left: '37.5%', top: '32.5%' }} />
            <div className="absolute rounded-full border border-yellow-500/15 bg-yellow-500/3"
              style={{ width: '45%', height: '60%', left: '27.5%', top: '20%' }} />
            <div className="absolute rounded-full border border-red-500/10 bg-red-500/2"
              style={{ width: '70%', height: '85%', left: '15%', top: '7.5%' }} />
          </>
        )}

        {/* Resource Pins */}
        {RESOURCES.map(r => (
          <div
            key={r.label}
            className="absolute z-10 flex flex-col items-center"
            style={{ left: `${r.x}%`, top: `${r.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            <div className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-sm"
              style={{ backgroundColor: r.color + '40', borderColor: r.color }}>
              {r.emoji}
            </div>
          </div>
        ))}

        {/* Responder Pins */}
        {pinPositions.map((pin, i) => {
          const isAccepted = responders[i]?.accepted
          return (
            <div
              key={pin.id}
              className="absolute z-20 flex flex-col items-center cursor-pointer transition-all duration-1000"
              style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: 'translate(-50%, -50%)' }}
              onClick={() => setSelectedPin(selectedPin?.id === pin.id ? null : pin)}
            >
              <div
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm"
                style={{
                  backgroundColor: pin.color + '30',
                  borderColor: pin.color,
                  boxShadow: isAccepted ? `0 0 12px ${pin.color}80` : 'none',
                }}
              >
                {pin.emoji}
              </div>
              {isAccepted && (
                <div className="bg-green-600/90 text-white text-[9px] px-1 py-0.5 rounded mt-0.5 whitespace-nowrap">
                  Yolda →
                </div>
              )}

              {/* Line to patient when accepted */}
              {isAccepted && (
                <svg className="absolute pointer-events-none"
                  style={{ width: 200, height: 200, left: -100, top: -100, opacity: 0.3 }}>
                  <line
                    x1="100" y1="100"
                    x2={100 + (50 - pin.x) * 2}
                    y2={100 + (50 - pin.y) * 2}
                    stroke={pin.color}
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                </svg>
              )}
            </div>
          )
        })}

        {/* Legend */}
        <div className="absolute bottom-3 left-3 flex gap-2 flex-wrap">
          <LegendItem color="#ef4444" label="1km" />
          <LegendItem color="#eab308" label="3km" />
          <LegendItem color="#ef4444" label="5km" />
        </div>

        {/* Selected Pin Info */}
        {selectedPin && (
          <div className="absolute top-3 right-3 bg-gray-900/90 border border-gray-700 rounded-xl p-3 min-w-32">
            <p className="text-xs font-semibold text-white">{selectedPin.name}</p>
            <p className="text-[10px] text-gray-400">{selectedPin.role}</p>
            <p className="text-[10px] text-green-400 mt-1">
              {responders[selectedPin.id - 1]?.accepted ? '✓ Qəbul etdi' : 'Gözlənilir'}
            </p>
          </div>
        )}
      </div>

      {/* Responder List Panel */}
      <div className="mx-4">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between bg-gray-900/60 border border-gray-800/50 rounded-t-2xl px-4 py-3"
        >
          <span className="text-sm font-semibold text-white">
            Aktiv Responder-lər ({responders.length})
          </span>
          {expanded ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronUp size={16} className="text-gray-400" />}
        </button>

        {expanded && (
          <div className="bg-gray-900/40 border-x border-b border-gray-800/50 rounded-b-2xl divide-y divide-gray-800/50">
            {responders.map((r, i) => (
              <div key={r.id} className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm ${
                      r.accepted ? 'bg-green-900/40' : 'bg-gray-800'
                    }`}>
                      {r.accepted ? '✅' : RESPONDER_PINS[i]?.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{r.name}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-500">{r.role}</span>
                        <span className="text-[10px] text-gray-600">•</span>
                        <span className="text-[10px] text-gray-500">{r.distance} km uzaqda</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end">
                      <Clock size={10} className="text-gray-500" />
                      <span className={`text-xs font-semibold ${r.accepted ? 'text-green-400' : 'text-yellow-400'}`}>
                        {r.eta} dəq
                      </span>
                    </div>
                    {r.accepted && (
                      <div className="flex gap-1 mt-1">
                        <button className="bg-green-950/50 p-1.5 rounded-lg">
                          <Phone size={10} className="text-green-400" />
                        </button>
                        <button className="bg-blue-950/50 p-1.5 rounded-lg">
                          <MessageSquare size={10} className="text-blue-400" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {r.accepted && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                      <span>Məsafə</span>
                      <span>{r.distance} km</span>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full transition-all duration-1000"
                        style={{ width: `${Math.random() * 40 + 20}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Ambulance row */}
            <div className="px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-red-950/40 flex items-center justify-center text-sm">🚑</div>
                  <div>
                    <p className="text-sm font-medium text-white">Rayon Ambulansı</p>
                    <p className="text-[10px] text-gray-500">58 km uzaqda</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-red-400">52 dəq</span>
                  <p className="text-[10px] text-gray-600">Yolda</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function MapBackground() {
  return (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #111827 0%, #0f172a 50%, #1a1f2e 100%)' }}>
      {/* Grid lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10">
        <defs>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#4b5563" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* Road lines */}
      <svg className="absolute inset-0 w-full h-full opacity-20">
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#6b7280" strokeWidth="2" />
        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#6b7280" strokeWidth="2" />
        <line x1="0" y1="30%" x2="100%" y2="65%" stroke="#6b7280" strokeWidth="1" />
        <line x1="20%" y1="0" x2="35%" y2="100%" stroke="#6b7280" strokeWidth="1" />
        <line x1="70%" y1="0" x2="80%" y2="100%" stroke="#6b7280" strokeWidth="1" />
      </svg>

      {/* Location labels */}
      <div className="absolute top-4 left-4 text-gray-600 text-[9px] font-mono">Füzuli r.</div>
      <div className="absolute bottom-4 right-4 text-gray-600 text-[9px] font-mono">+39.7770, +47.7020</div>
    </div>
  )
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-1 bg-gray-900/70 px-2 py-0.5 rounded-full">
      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-[9px] text-gray-400">{label}</span>
    </div>
  )
}
