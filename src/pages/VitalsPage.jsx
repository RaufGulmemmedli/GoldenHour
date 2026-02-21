import { useState, useEffect, useCallback } from 'react'
import { Heart, Activity, Thermometer, Wind, Droplets, Zap, Bluetooth, BluetoothConnected, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react'
import { useEmergencyStore } from '../store/emergencyStore'
import ECGLine from '../components/ECGLine'

const generateHistory = (base, variance, count = 20) =>
  Array.from({ length: count }, (_, i) => ({
    time: `${count - i}dq`,
    value: Math.round(base + (Math.random() - 0.5) * variance * 2),
  }))

export default function VitalsPage() {
  const { vitals, updateVitals, simulateCriticalVital } = useEmergencyStore()
  const [devices, setDevices] = useState([
    { id: 1, name: 'Apple Watch Ultra 2', type: 'Smartwatch', connected: true, battery: 78 },
    { id: 2, name: 'Masimo MightySat', type: 'Pulse Oximeter', connected: true, battery: 91 },
    { id: 3, name: 'AliveCor KardiaMobile', type: 'Portable ECG', connected: false, battery: 45 },
  ])
  const [hrHistory] = useState(generateHistory(85, 12))
  const [spo2History] = useState(generateHistory(97, 2))
  const [activeTab, setActiveTab] = useState('current')
  const [scanning, setScanning] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      updateVitals({
        ...vitals,
        heartRate: Math.round(vitals.heartRate + (Math.random() - 0.5) * 4),
        spo2: Math.min(100, Math.max(85, vitals.spo2 + (Math.random() - 0.5) * 1)),
        respiratoryRate: Math.round(vitals.respiratoryRate + (Math.random() - 0.5) * 2),
      })
    }, 3000)
    return () => clearInterval(interval)
  }, [vitals])

  const handleScan = () => {
    setScanning(true)
    setTimeout(() => {
      setDevices(prev => prev.map(d => d.id === 3 ? { ...d, connected: true } : d))
      setScanning(false)
    }, 2000)
  }

  const isCritical = vitals.heartRate > 120 || vitals.spo2 < 92
  const hrTrend = vitals.heartRate > 100 ? 'up' : 'down'

  return (
    <div className="flex flex-col min-h-screen pb-20 px-4 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-lg font-bold text-white">Vital Monitorinq</h1>
          <p className="text-xs text-gray-500">Passiv rejim — hər 30 saniyə</p>
        </div>
        {isCritical && (
          <div className="bg-red-950/60 border border-red-800/50 rounded-xl px-3 py-2 text-center">
            <p className="text-red-400 text-xs font-bold animate-blink">⚠ ANOMALİYA</p>
            <p className="text-[10px] text-red-500">Kritik dəyər</p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900/60 p-1 rounded-xl mb-5">
        {['current', 'history', 'devices'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === tab ? 'bg-red-600 text-white' : 'text-gray-500'
            }`}
          >
            {tab === 'current' ? 'Cari' : tab === 'history' ? 'Tarix' : 'Cihazlar'}
          </button>
        ))}
      </div>

      {activeTab === 'current' && (
        <div className="space-y-4 animate-fade-in">
          {/* ECG */}
          <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-300">12-Lead ECG</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                vitals.ecgNormal ? 'bg-green-950/50 text-green-400' : 'bg-red-950/50 text-red-400'
              }`}>
                {vitals.ecgNormal ? 'Normal Sinus Ritmi' : 'Aritmiya Aşkarlandı'}
              </span>
            </div>
            <ECGLine color={isCritical ? '#ef4444' : '#22c55e'} height={56} />
          </div>

          {/* Main Vitals */}
          <div className="grid grid-cols-2 gap-3">
            <BigVitalCard
              label="Ürək Ritmi"
              value={vitals.heartRate}
              unit="bpm"
              icon={<Heart size={20} className="text-red-400" />}
              color="red"
              normal="60–100"
              status={vitals.heartRate > 120 ? 'critical' : vitals.heartRate > 100 ? 'warning' : 'normal'}
              trend={hrTrend}
            />
            <BigVitalCard
              label="Qan Oksigeni"
              value={vitals.spo2}
              unit="%"
              icon={<Droplets size={20} className="text-blue-400" />}
              color="blue"
              normal="95–100%"
              status={vitals.spo2 < 90 ? 'critical' : vitals.spo2 < 94 ? 'warning' : 'normal'}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <SmallVitalCard label="Tənəffüs" value={vitals.respiratoryRate} unit="/dəq" normal="12–20" icon="🫁" />
            <SmallVitalCard label="Temperatur" value={vitals.temperature} unit="°C" normal="36.1–37.2" icon="🌡️" />
            <SmallVitalCard label="Qan Təzyiqi" value={vitals.bloodPressure} unit="mmHg" normal="<120/80" icon="💉" />
          </div>

          {/* Mini Sparklines */}
          <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
            <p className="text-xs font-semibold text-gray-300 mb-3">Son 20 Dəqiqə Trendi</p>
            <MiniChart data={hrHistory} color="#ef4444" label="Nəbz (bpm)" />
            <div className="mt-3">
              <MiniChart data={spo2History} color="#3b82f6" label="SpO₂ (%)" />
            </div>
          </div>

          {/* Simulate Button */}
          <button
            onClick={simulateCriticalVital}
            className="w-full bg-orange-950/40 border border-orange-900/40 text-orange-400 rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-2"
          >
            <Zap size={15} />
            Kritik Vital Simulasiya Et (Demo)
          </button>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
            <p className="text-sm font-semibold text-white mb-4">Son 24 Saatlıq Vital Tarix</p>
            <div className="space-y-4">
              {[
                { time: '03:00', event: 'Anomaliya Aşkarlandı', detail: 'HR: 142, SpO₂: 91%', type: 'critical' },
                { time: '03:02', event: 'Avtomatik SOS Aktivləşdi', detail: 'Sistem özbaşına hadisə yaratdı', type: 'alert' },
                { time: '14:30', event: 'Günlük Yoxlama', detail: 'Bütün vitals normal hüdudlarda', type: 'normal' },
                { time: '09:15', event: 'Egzersiz Aşkarlandı', detail: 'HR peak: 158 bpm — 22 dəq', type: 'info' },
                { time: '07:00', event: 'Oyanış', detail: 'HR: 72, SpO₂: 98%', type: 'normal' },
              ].map((item, i) => (
                <div key={i} className="flex gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    item.type === 'critical' ? 'bg-red-500' :
                    item.type === 'alert' ? 'bg-orange-500' :
                    item.type === 'info' ? 'bg-blue-500' : 'bg-green-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <p className="text-sm text-white">{item.event}</p>
                      <span className="text-xs text-gray-500">{item.time}</span>
                    </div>
                    <p className="text-xs text-gray-500">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'devices' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-300">{devices.filter(d => d.connected).length}/{devices.length} cihaz bağlıdır</p>
            <button
              onClick={handleScan}
              className={`flex items-center gap-1.5 text-xs text-blue-400 bg-blue-950/40 border border-blue-900/40 px-3 py-1.5 rounded-lg ${scanning ? 'animate-pulse' : ''}`}
            >
              <RefreshCw size={12} className={scanning ? 'animate-spin' : ''} />
              {scanning ? 'Axtarılır...' : 'Skan Et'}
            </button>
          </div>

          {devices.map(device => (
            <div key={device.id} className={`rounded-2xl border p-4 transition-all ${
              device.connected ? 'bg-gray-900/60 border-gray-800/50' : 'bg-gray-900/30 border-gray-800/30 opacity-60'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    device.connected ? 'bg-blue-950/50' : 'bg-gray-800'
                  }`}>
                    {device.connected
                      ? <BluetoothConnected size={18} className="text-blue-400" />
                      : <Bluetooth size={18} className="text-gray-500" />
                    }
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{device.name}</p>
                    <p className="text-xs text-gray-500">{device.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-medium ${device.connected ? 'text-green-400' : 'text-gray-600'}`}>
                    {device.connected ? 'Bağlıdır' : 'Bağlı deyil'}
                  </p>
                  {device.connected && (
                    <p className="text-xs text-gray-500">🔋 {device.battery}%</p>
                  )}
                </div>
              </div>

              {device.connected && (
                <div className="mt-3 bg-gray-800/30 rounded-lg p-2 flex items-center justify-between">
                  <span className="text-xs text-gray-400">Son sinxronizasiya</span>
                  <span className="text-xs text-green-400">12 saniyə əvvəl</span>
                </div>
              )}
            </div>
          ))}

          <div className="bg-gray-900/40 rounded-2xl border border-gray-800/30 p-4 border-dashed text-center">
            <Bluetooth size={24} className="text-gray-600 mx-auto mb-2" />
            <p className="text-xs text-gray-500">Yeni cihaz əlavə et</p>
            <p className="text-[10px] text-gray-600 mt-1">BLE protokolu ilə avtomatik aşkarlanır</p>
          </div>
        </div>
      )}
    </div>
  )
}

function BigVitalCard({ label, value, unit, icon, color, normal, status, trend }) {
  const colors = {
    normal: { bg: 'bg-gray-900/60', border: 'border-gray-800/50', text: 'text-white' },
    warning: { bg: 'bg-yellow-950/30', border: 'border-yellow-900/40', text: 'text-yellow-400' },
    critical: { bg: 'bg-red-950/30', border: 'border-red-900/40', text: 'text-red-400' },
  }
  const c = colors[status]
  return (
    <div className={`${c.bg} border ${c.border} rounded-2xl p-4`}>
      <div className="flex items-center justify-between mb-2">
        {icon}
        {trend && (
          trend === 'up'
            ? <TrendingUp size={14} className="text-red-400" />
            : <TrendingDown size={14} className="text-green-400" />
        )}
      </div>
      <p className={`text-3xl font-black ${c.text} ${status === 'critical' ? 'animate-blink' : ''}`}>{value}</p>
      <p className="text-xs text-gray-500">{unit}</p>
      <p className="text-xs text-gray-600 mt-1">{label}</p>
      <p className="text-[10px] text-gray-600 mt-0.5">Normal: {normal}</p>
    </div>
  )
}

function SmallVitalCard({ label, value, unit, normal, icon }) {
  return (
    <div className="bg-gray-900/60 border border-gray-800/50 rounded-xl p-3 text-center">
      <span className="text-xl">{icon}</span>
      <p className="text-sm font-bold text-white mt-1">{value}</p>
      <p className="text-[10px] text-gray-500">{unit}</p>
      <p className="text-[9px] text-gray-600 mt-0.5">{label}</p>
    </div>
  )
}

function MiniChart({ data, color, label }) {
  const max = Math.max(...data.map(d => d.value))
  const min = Math.min(...data.map(d => d.value))
  const range = max - min || 1
  const h = 40

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 280
    const y = h - ((d.value - min) / range) * h
    return `${x},${y}`
  }).join(' ')

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] text-gray-500">{label}</p>
        <p className="text-[10px] text-gray-400">{data[data.length - 1]?.value}</p>
      </div>
      <svg width="100%" height={h} viewBox={`0 0 280 ${h}`} preserveAspectRatio="none">
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.8"
        />
        <polyline
          points={`0,${h} ${points} 280,${h}`}
          fill={color}
          opacity="0.06"
        />
      </svg>
    </div>
  )
}
