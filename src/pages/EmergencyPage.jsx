import { useState, useEffect } from 'react'
import { AlertTriangle, CheckCircle, XCircle, Clock, MapPin, Phone, Navigation, Heart, Activity, ChevronRight, User } from 'lucide-react'
import { useEmergencyStore } from '../store/emergencyStore'
import ECGLine from '../components/ECGLine'

export default function EmergencyPage() {
  const { incident, triageResult, responders, vitals, emergencyStep, resolveEmergency, setView } = useEmergencyStore()
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  if (!incident) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen pb-20 px-4">
        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle size={28} className="text-gray-500" />
        </div>
        <p className="text-gray-400 text-sm mb-4">Aktiv hadisə yoxdur</p>
        <button
          onClick={() => setView('home')}
          className="bg-red-600 text-white px-6 py-3 rounded-xl text-sm font-medium"
        >
          Ana Səhifəyə Qayıt
        </button>
      </div>
    )
  }

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="flex flex-col min-h-screen pb-20">
      {/* Critical Header */}
      <div className="bg-red-950/80 border-b border-red-900/50 px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
            <span className="text-red-400 font-bold text-sm tracking-wider">TƏCİLİ HADİSƏ</span>
          </div>
          <span className="text-gray-400 text-xs font-mono bg-gray-900/50 px-2 py-0.5 rounded">
            ⏱ {formatTime(elapsed)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shrink-0 animate-heartbeat">
            <Heart size={18} className="text-white fill-white" />
          </div>
          <div>
            <p className="text-white font-semibold">{incident.id}</p>
            <div className="flex items-center gap-1 text-gray-400 text-xs">
              <MapPin size={10} />
              <span>{incident.location}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Vitals */}
        <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
          <h3 className="text-xs font-semibold text-gray-400 mb-3 flex items-center gap-2">
            <Activity size={12} className="text-red-400" />
            CANLÜ VİTAL GÖSTƏRİCİLƏR
          </h3>
          <ECGLine color="#ef4444" height={40} />
          <div className="grid grid-cols-3 gap-2 mt-3">
            <MiniVital label="HR" value={vitals.heartRate} unit="bpm" critical={vitals.heartRate > 120} />
            <MiniVital label="SpO₂" value={vitals.spo2} unit="%" critical={vitals.spo2 < 92} />
            <MiniVital label="Temp" value={vitals.temperature} unit="°C" />
          </div>
        </div>

        {/* AI Triage */}
        {emergencyStep >= 2 && triageResult && (
          <div className="animate-slide-up">
            <div className="severity-critical rounded-2xl border p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-red-600/50 rounded-lg flex items-center justify-center">
                  <span className="text-sm">🤖</span>
                </div>
                <div>
                  <p className="text-xs text-gray-400">AI Triaj Nəticəsi</p>
                  <div className="flex items-center gap-2">
                    <span className="text-red-400 font-black text-lg tracking-wider">
                      {triageResult.severity}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-900/50 px-1.5 py-0.5 rounded">
                      {Math.round(triageResult.confidence * 100)}% əminlik
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <p className="text-xs text-gray-400 font-medium">Güman Edilən Vəziyyət:</p>
                {triageResult.possibleConditions.map(c => (
                  <div key={c} className="flex items-center gap-2">
                    <span className="w-1 h-1 bg-red-400 rounded-full" />
                    <span className="text-sm text-white">{c}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-green-400 font-medium flex items-center gap-1">
                  <CheckCircle size={10} /> Dərhal Edilməlilər:
                </p>
                {triageResult.immediateActions.map((a, i) => (
                  <div key={i} className="flex gap-2 bg-green-950/30 rounded-lg px-3 py-2">
                    <span className="text-green-400 text-xs font-bold shrink-0">{i + 1}.</span>
                    <span className="text-xs text-gray-300">{a}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 space-y-1.5">
                <p className="text-xs text-red-400 font-medium flex items-center gap-1">
                  <XCircle size={10} /> Edilməməlilər:
                </p>
                {triageResult.doNotDo.map((d, i) => (
                  <div key={i} className="flex gap-2 bg-red-950/30 rounded-lg px-3 py-2">
                    <span className="text-red-400 text-xs">✕</span>
                    <span className="text-xs text-gray-300">{d}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Responders */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Aktivləşdirilən Responder-lər</h3>
          {responders.map((r, i) => (
            <div
              key={r.id}
              className={`rounded-xl border p-3 transition-all duration-500 ${
                r.accepted
                  ? 'bg-green-950/30 border-green-900/50'
                  : emergencyStep >= 2
                  ? 'bg-gray-900/60 border-gray-800/50 animate-pulse'
                  : 'bg-gray-900/40 border-gray-800/30 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm ${
                    r.accepted ? 'bg-green-800/50' : 'bg-gray-800'
                  }`}>
                    {r.accepted ? '✅' : '👤'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-bold ${r.accepted ? 'text-green-400' : 'text-gray-500'}`}>
                    {r.accepted ? 'Qəbul Etdi' : 'Gözlənilir...'}
                  </p>
                  <p className="text-xs text-gray-500">{r.distance} km • {r.eta} dəq</p>
                </div>
              </div>
              {r.accepted && (
                <div className="mt-2 bg-green-950/30 rounded-lg p-2 flex items-center gap-2">
                  <Navigation size={12} className="text-green-400 animate-spin-slow" />
                  <span className="text-xs text-green-400">Yola düşdü — ETA: {r.eta} dəqiqə</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Hospital Pre-alert */}
        {emergencyStep >= 3 && (
          <div className="animate-slide-up bg-blue-950/30 border border-blue-900/50 rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xl">🏥</span>
              <div>
                <p className="text-sm font-semibold text-white">Şuşa Rayon Xəstəxanası</p>
                <p className="text-xs text-blue-400">Pre-Alert Göndərildi ✓</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="bg-gray-900/50 rounded-lg p-2 text-center">
                <p className="text-lg font-bold text-white">8</p>
                <p className="text-[10px] text-gray-500">Boş Çarpayı</p>
              </div>
              <div className="bg-gray-900/50 rounded-lg p-2 text-center">
                <p className="text-lg font-bold text-green-400">Hazır</p>
                <p className="text-[10px] text-gray-500">Kardioloq</p>
              </div>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="bg-gray-900/40 rounded-2xl border border-gray-800/50 p-4">
          <h3 className="text-xs font-semibold text-gray-400 mb-3">HADİSƏ XƏTTİ</h3>
          <div className="space-y-3">
            <TimelineItem done={true} time={incident.reportedAt} text="Hadisə bildirildi (IoT avtomatik)" />
            <TimelineItem done={emergencyStep >= 1} time="+2s" text="AI Triaj başladı" />
            <TimelineItem done={emergencyStep >= 2} time="+4s" text="Responder-lər aktivləşdirildi" />
            <TimelineItem done={emergencyStep >= 3} time="+6s" text="Xəstəxanaya pre-alert göndərildi" />
            <TimelineItem done={false} time="~35 dəq" text="Xəstəxanaya çatacaq" />
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 pb-2">
          <button className="bg-green-900/40 border border-green-800/50 text-green-400 rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-2">
            <Phone size={15} />
            103 Zəng
          </button>
          <button
            onClick={resolveEmergency}
            className="bg-gray-800/60 border border-gray-700/50 text-gray-400 rounded-xl py-3 text-sm font-medium"
          >
            Hadisəni Bağla
          </button>
        </div>
      </div>
    </div>
  )
}

function MiniVital({ label, value, unit, critical }) {
  return (
    <div className={`rounded-lg p-2 text-center ${critical ? 'bg-red-950/40' : 'bg-gray-800/40'}`}>
      <p className={`text-base font-bold ${critical ? 'text-red-400 animate-blink' : 'text-white'}`}>
        {value}
      </p>
      <p className="text-[9px] text-gray-500">{label} {unit}</p>
    </div>
  )
}

function TimelineItem({ done, time, text }) {
  return (
    <div className="flex items-start gap-3">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
        done ? 'bg-green-600' : 'bg-gray-800 border border-gray-700'
      }`}>
        {done ? <CheckCircle size={12} className="text-white" /> : <span className="w-1.5 h-1.5 bg-gray-600 rounded-full" />}
      </div>
      <div>
        <p className={`text-xs ${done ? 'text-white' : 'text-gray-600'}`}>{text}</p>
        <p className="text-[10px] text-gray-600">{time}</p>
      </div>
    </div>
  )
}
