import { useState, useEffect } from 'react'
import { Bell, CheckCircle, XCircle, Navigation, Clock, AlertTriangle, Activity, MapPin, Phone, Star, Shield, ChevronRight } from 'lucide-react'
import { useEmergencyStore } from '../store/emergencyStore'

const MOCK_NOTIFICATIONS = [
  {
    id: 'GH-471892',
    severity: 'CRITICAL',
    type: 'Güman edilən MI',
    location: 'Füzuli, H. Əliyev küç. 14',
    distance: 1.2,
    eta: 4,
    vitals: 'HR: 142 | SpO₂: 91%',
    time: '03:07',
    status: 'pending',
  },
  {
    id: 'GH-471743',
    severity: 'HIGH',
    type: 'Travma — Düşmə',
    location: 'Füzuli, Şəhidlər meydanı',
    distance: 2.9,
    eta: 8,
    vitals: 'HR: 108 | SpO₂: 94%',
    time: '02:42',
    status: 'accepted',
  },
]

export default function ResponderPage() {
  const { isEmergencyActive, triggerEmergency } = useEmergencyStore()
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)
  const [isOnDuty, setIsOnDuty] = useState(true)
  const [stats] = useState({ today: 3, week: 14, rating: 4.8, totalKm: 47 })
  const [activeTab, setActiveTab] = useState('alerts')

  useEffect(() => {
    if (isEmergencyActive) {
      const newNotif = {
        id: 'GH-' + Date.now().toString().slice(-6),
        severity: 'CRITICAL',
        type: 'Güman edilən MI — Smartwatch Alert',
        location: 'Füzuli, H. Əliyev küç. 14',
        distance: 1.2,
        eta: 4,
        vitals: 'HR: 142 | SpO₂: 91%',
        time: new Date().toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' }),
        status: 'pending',
      }
      setNotifications(prev => [newNotif, ...prev])
    }
  }, [isEmergencyActive])

  const handleAccept = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'accepted' } : n))
  }
  const handleDecline = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'declined' } : n))
  }

  return (
    <div className="flex flex-col min-h-screen pb-20 px-4 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-lg font-bold text-white">Responder Panel</h1>
          <p className="text-xs text-gray-500">Dr. Əli Hüseynov • Həkim</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{isOnDuty ? 'Növbədə' : 'Mövcud deyil'}</span>
          <button
            onClick={() => setIsOnDuty(!isOnDuty)}
            className={`w-12 h-6 rounded-full transition-all relative ${isOnDuty ? 'bg-green-600' : 'bg-gray-700'}`}
          >
            <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ${isOnDuty ? 'left-6.5' : 'left-0.5'}`}
              style={{ left: isOnDuty ? '26px' : '2px' }} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        <StatCard value={stats.today} label="Bugün" color="text-green-400" />
        <StatCard value={stats.week} label="Bu həftə" color="text-blue-400" />
        <StatCard value={stats.rating} label="Reytinq ⭐" color="text-yellow-400" />
        <StatCard value={`${stats.totalKm}km`} label="Məsafə" color="text-purple-400" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900/60 p-1 rounded-xl mb-5">
        {['alerts', 'active', 'history'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all relative ${
              activeTab === tab ? 'bg-red-600 text-white' : 'text-gray-500'
            }`}
          >
            {tab === 'alerts' ? 'Bildirişlər' : tab === 'active' ? 'Aktiv' : 'Tarix'}
            {tab === 'alerts' && notifications.filter(n => n.status === 'pending').length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] flex items-center justify-center text-white">
                {notifications.filter(n => n.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'alerts' && (
        <div className="space-y-3 animate-fade-in">
          {notifications.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Bell size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Yeni bildiriş yoxdur</p>
            </div>
          )}
          {notifications.map(notif => (
            <NotificationCard
              key={notif.id}
              notif={notif}
              onAccept={() => handleAccept(notif.id)}
              onDecline={() => handleDecline(notif.id)}
            />
          ))}
        </div>
      )}

      {activeTab === 'active' && (
        <div className="space-y-4 animate-fade-in">
          {notifications.filter(n => n.status === 'accepted').length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Shield size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Aktiv tapşırıq yoxdur</p>
            </div>
          ) : (
            notifications.filter(n => n.status === 'accepted').map(notif => (
              <div key={notif.id} className="bg-green-950/30 border border-green-900/40 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-green-400">AKTIV HADİSƏ</span>
                  <span className="text-xs text-gray-500">{notif.id}</span>
                </div>
                <p className="text-sm font-semibold text-white mb-1">{notif.type}</p>
                <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                  <MapPin size={10} />
                  <span>{notif.location}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center">
                    <p className="text-sm font-bold text-white">{notif.eta} dəq</p>
                    <p className="text-[10px] text-gray-500">ETA</p>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center">
                    <p className="text-sm font-bold text-white">{notif.distance} km</p>
                    <p className="text-[10px] text-gray-500">Məsafə</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button className="bg-blue-900/40 border border-blue-800/50 text-blue-400 rounded-xl py-2.5 text-xs flex items-center justify-center gap-1">
                    <Navigation size={12} />
                    GPS
                  </button>
                  <button className="bg-green-900/40 border border-green-800/50 text-green-400 rounded-xl py-2.5 text-xs flex items-center justify-center gap-1">
                    <Phone size={12} />
                    Zəng
                  </button>
                  <button className="bg-gray-800/60 border border-gray-700/50 text-gray-300 rounded-xl py-2.5 text-xs">
                    Çatdım
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-2 animate-fade-in">
          {[
            { id: 'GH-471521', type: 'İnme şübhəsi', date: '20 Fev, 14:30', status: 'Tamamlandı', rating: 5 },
            { id: 'GH-471398', type: 'Ürək ritmi bozukluğu', date: '19 Fev, 09:15', status: 'Tamamlandı', rating: 5 },
            { id: 'GH-471287', type: 'Düşmə — Sınıq şübhəsi', date: '18 Fev, 22:42', status: 'Tamamlandı', rating: 4 },
            { id: 'GH-471102', type: 'Ağır allergik reaksiya', date: '17 Fev, 11:00', status: 'Tamamlandı', rating: 5 },
          ].map(h => (
            <div key={h.id} className="bg-gray-900/60 border border-gray-800/50 rounded-xl p-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-white">{h.type}</p>
                <p className="text-xs text-gray-500">{h.date}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-green-400">{h.status}</p>
                <p className="text-xs text-yellow-400">{'⭐'.repeat(h.rating)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Guidance Panel (if active incident) */}
      {notifications.some(n => n.status === 'accepted') && (
        <div className="mt-4 bg-blue-950/30 border border-blue-900/40 rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-blue-400 mb-3 flex items-center gap-2">
            <Activity size={14} />
            AI Rəhbərlik
          </h3>
          <div className="space-y-2">
            {[
              { step: 1, text: 'Bilinç vəziyyətini yoxlayın (AVPU)', done: true },
              { step: 2, text: 'Aspirin verin (əgər əksi göstərici yoxsa)', done: true },
              { step: 3, text: '12-lead ECG çəkin', done: false },
              { step: 4, text: 'IV giriş açın — normal salin başladın', done: false },
            ].map(({ step, text, done }) => (
              <div key={step} className={`flex items-center gap-3 p-2 rounded-lg ${done ? 'opacity-60' : 'bg-blue-900/20'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  done ? 'bg-green-600' : 'bg-blue-600 animate-pulse'
                }`}>
                  {done ? <CheckCircle size={12} className="text-white" /> : <span className="text-white text-xs font-bold">{step}</span>}
                </div>
                <span className={`text-xs ${done ? 'text-gray-500 line-through' : 'text-white'}`}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ value, label, color }) {
  return (
    <div className="bg-gray-900/60 border border-gray-800/50 rounded-xl p-2 text-center">
      <p className={`text-base font-black ${color}`}>{value}</p>
      <p className="text-[9px] text-gray-600 leading-tight mt-0.5">{label}</p>
    </div>
  )
}

function NotificationCard({ notif, onAccept, onDecline }) {
  const severityColors = {
    CRITICAL: { bg: 'bg-red-950/60', border: 'border-red-900/60', badge: 'bg-red-600', text: 'text-red-400' },
    HIGH: { bg: 'bg-orange-950/50', border: 'border-orange-900/50', badge: 'bg-orange-600', text: 'text-orange-400' },
    MEDIUM: { bg: 'bg-yellow-950/40', border: 'border-yellow-900/40', badge: 'bg-yellow-600', text: 'text-yellow-400' },
  }
  const c = severityColors[notif.severity] || severityColors.MEDIUM
  const isPending = notif.status === 'pending'
  const isDeclined = notif.status === 'declined'

  return (
    <div className={`${c.bg} border ${c.border} rounded-2xl p-4 ${isPending ? 'animate-fade-in' : ''} ${isDeclined ? 'opacity-40' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold text-white px-2 py-0.5 rounded-full ${c.badge}`}>
            {notif.severity}
          </span>
          {isPending && <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />}
        </div>
        <span className="text-xs text-gray-500">{notif.time}</span>
      </div>

      <p className="text-sm font-semibold text-white mb-1">{notif.type}</p>
      <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
        <MapPin size={10} />
        <span>{notif.location}</span>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-1 text-xs">
          <Clock size={10} className="text-gray-500" />
          <span className="text-gray-400">{notif.eta} dəq</span>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <Navigation size={10} className="text-gray-500" />
          <span className="text-gray-400">{notif.distance} km</span>
        </div>
      </div>

      <div className="bg-gray-900/50 rounded-lg px-3 py-2 mb-3 flex items-center gap-2">
        <Activity size={12} className={c.text} />
        <span className="text-xs text-gray-300 font-mono">{notif.vitals}</span>
      </div>

      {isPending && (
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onAccept}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95"
          >
            <CheckCircle size={14} />
            Qəbul Et
          </button>
          <button
            onClick={onDecline}
            className="bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-1.5 transition-all active:scale-95"
          >
            <XCircle size={14} />
            İmtina
          </button>
        </div>
      )}
      {notif.status === 'accepted' && (
        <div className="flex items-center gap-2 text-green-400">
          <CheckCircle size={14} />
          <span className="text-xs font-medium">Qəbul edildi — Yola düşün</span>
        </div>
      )}
      {isDeclined && (
        <p className="text-xs text-gray-600">İmtina edildi</p>
      )}
    </div>
  )
}
