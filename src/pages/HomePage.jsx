import { useState, useEffect } from 'react'
import { Heart, AlertTriangle, Activity, Shield, Clock, Phone, Mic, MicOff, ChevronRight, Zap } from 'lucide-react'
import { useEmergencyStore } from '../store/emergencyStore'
import ECGLine from '../components/ECGLine'

export default function HomePage() {
  const { vitals, triggerEmergency, simulateCriticalVital, isEmergencyActive, setView } = useEmergencyStore()
  const [holding, setHolding] = useState(false)
  const [holdProgress, setHoldProgress] = useState(0)
  const [holdTimer, setHoldTimer] = useState(null)
  const [recording, setRecording] = useState(false)
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const startHold = () => {
    setHolding(true)
    setHoldProgress(0)
    const start = Date.now()
    const timer = setInterval(() => {
      const elapsed = Date.now() - start
      const progress = Math.min((elapsed / 2000) * 100, 100)
      setHoldProgress(progress)
      if (progress >= 100) {
        clearInterval(timer)
        setHolding(false)
        setHoldProgress(0)
        triggerEmergency()
      }
    }, 30)
    setHoldTimer(timer)
  }

  const endHold = () => {
    if (holdTimer) clearInterval(holdTimer)
    setHolding(false)
    setHoldProgress(0)
  }

  const isCritical = vitals.heartRate > 120 || vitals.spo2 < 92

  return (
    <div className="flex flex-col min-h-screen pb-20 px-4 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-red-600 rounded-lg flex items-center justify-center">
              <Heart size={14} className="text-white fill-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">GoldenHour</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5 ml-9">
            {time.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isCritical && (
            <div className="flex items-center gap-1 bg-red-950/60 border border-red-800/50 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
              <span className="text-xs text-red-400 font-medium">Kritik</span>
            </div>
          )}
          <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center">
            <span className="text-sm">👤</span>
          </div>
        </div>
      </div>

      {/* ECG Strip */}
      <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-3 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400 font-medium">Canlı ECG Monitorinq</span>
          <span className="text-xs text-green-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            Aktiv
          </span>
        </div>
        <ECGLine color={isCritical ? '#ef4444' : '#22c55e'} height={44} />
      </div>

      {/* Vitals Grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <VitalCard
          label="Nəbz"
          value={vitals.heartRate}
          unit="bpm"
          icon={<Heart size={14} />}
          status={vitals.heartRate > 120 ? 'critical' : vitals.heartRate > 100 ? 'warning' : 'normal'}
        />
        <VitalCard
          label="SpO₂"
          value={vitals.spo2}
          unit="%"
          icon={<Activity size={14} />}
          status={vitals.spo2 < 90 ? 'critical' : vitals.spo2 < 94 ? 'warning' : 'normal'}
        />
        <VitalCard
          label="Tənəffüs"
          value={vitals.respiratoryRate}
          unit="/dəq"
          icon={<Zap size={14} />}
          status={vitals.respiratoryRate > 25 ? 'warning' : 'normal'}
        />
      </div>

      {/* Emergency SOS Button */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative mb-3">
          {holding && (
            <>
              <div className="absolute inset-0 rounded-full bg-red-600/20 animate-ping" style={{ transform: 'scale(1.5)' }} />
              <div className="absolute inset-0 rounded-full bg-red-600/10 animate-ping" style={{ transform: 'scale(2)', animationDelay: '0.3s' }} />
            </>
          )}

          <button
            onMouseDown={startHold}
            onMouseUp={endHold}
            onMouseLeave={endHold}
            onTouchStart={startHold}
            onTouchEnd={endHold}
            className="relative w-40 h-40 rounded-full flex flex-col items-center justify-center select-none transition-transform duration-150"
            style={{
              background: holding
                ? `conic-gradient(#ef4444 ${holdProgress * 3.6}deg, #1f2937 ${holdProgress * 3.6}deg)`
                : 'radial-gradient(circle, #dc2626, #991b1b)',
              transform: holding ? 'scale(0.96)' : 'scale(1)',
              boxShadow: holding
                ? '0 0 40px rgba(239, 68, 68, 0.6), 0 0 80px rgba(239, 68, 68, 0.2)'
                : '0 0 20px rgba(239, 68, 68, 0.4)',
            }}
          >
            <div
              className="absolute inset-2 rounded-full flex flex-col items-center justify-center"
              style={{ background: 'radial-gradient(circle, #dc2626, #991b1b)' }}
            >
              <AlertTriangle size={32} className="text-white mb-1" />
              <span className="text-white font-bold text-base tracking-widest">SOS</span>
              <span className="text-white/70 text-[10px] mt-0.5">
                {holding ? `${Math.round(holdProgress)}%` : '2 san. basın'}
              </span>
            </div>
          </button>
        </div>
        <p className="text-gray-500 text-xs text-center">Basıb saxlayın — təcili yardım aktivləşəcək</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <QuickAction
          icon={<Mic size={18} className="text-blue-400" />}
          title="Səsli Simptom"
          desc="Mikrofonla danışın"
          bg="bg-blue-950/40 border-blue-900/40"
          onClick={() => setRecording(!recording)}
        />
        <QuickAction
          icon={<Phone size={18} className="text-green-400" />}
          title="103 Zəng"
          desc="Birbaşa ambulans"
          bg="bg-green-950/40 border-green-900/40"
          onClick={() => {}}
        />
        <QuickAction
          icon={<Shield size={18} className="text-purple-400" />}
          title="Yaxın Responder"
          desc="3 nəfər hazırdır"
          bg="bg-purple-950/40 border-purple-900/40"
          onClick={() => setView('tracking')}
        />
        <QuickAction
          icon={<Activity size={18} className="text-orange-400" />}
          title="IoT Sınaq"
          desc="Kritik vital simulasiya"
          bg="bg-orange-950/40 border-orange-900/40"
          onClick={simulateCriticalVital}
        />
      </div>

      {/* Nearby Resources */}
      <div className="bg-gray-900/40 rounded-2xl border border-gray-800/50 p-4">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
          <Clock size={14} className="text-yellow-400" />
          Yaxın Resurslar
        </h3>
        <div className="space-y-2">
          {[
            { emoji: '🚑', label: 'Ən yaxın ambulans', value: '58 km — 52 dəq', color: 'text-red-400' },
            { emoji: '👨‍⚕️', label: 'Ən yaxın həkim', value: '1.2 km — 4 dəq', color: 'text-green-400' },
            { emoji: '🏥', label: 'Şuşa RXK', value: '35 km — 32 dəq', color: 'text-blue-400' },
            { emoji: '💊', label: 'Eczaçı (açıqdır)', value: '0.8 km — 2 dəq', color: 'text-purple-400' },
          ].map(({ emoji, label, value, color }) => (
            <div key={label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">{emoji}</span>
                <span className="text-xs text-gray-400">{label}</span>
              </div>
              <span className={`text-xs font-medium ${color}`}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function VitalCard({ label, value, unit, icon, status }) {
  const statusColors = {
    normal: 'text-green-400 border-green-900/40 bg-green-950/20',
    warning: 'text-yellow-400 border-yellow-900/40 bg-yellow-950/20',
    critical: 'text-red-400 border-red-900/40 bg-red-950/20',
  }
  return (
    <div className={`rounded-xl border p-3 flex flex-col gap-1 ${statusColors[status]}`}>
      <div className="flex items-center gap-1 opacity-70">{icon}<span className="text-[10px]">{label}</span></div>
      <div className="flex items-end gap-0.5">
        <span className="text-xl font-bold leading-none">{value}</span>
        <span className="text-[10px] pb-0.5 opacity-60">{unit}</span>
      </div>
      {status === 'critical' && <span className="text-[9px] animate-blink">⚠ Kritik</span>}
    </div>
  )
}

function QuickAction({ icon, title, desc, bg, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`${bg} border rounded-xl p-3 flex items-center gap-3 text-left transition-all active:scale-95`}
    >
      <div className="shrink-0">{icon}</div>
      <div>
        <p className="text-xs font-semibold text-white">{title}</p>
        <p className="text-[10px] text-gray-500">{desc}</p>
      </div>
    </button>
  )
}
