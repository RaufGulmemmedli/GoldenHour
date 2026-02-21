import { useState, useEffect } from 'react'
import { Building2, Activity, Droplets, Clock, AlertTriangle, CheckCircle, Users, Bed, ChevronRight, Bell, Stethoscope, TrendingUp } from 'lucide-react'
import { useEmergencyStore } from '../store/emergencyStore'

export default function HospitalPage() {
  const { isEmergencyActive, incident, triageResult } = useEmergencyStore()
  const [alerts, setAlerts] = useState([
    {
      id: 'GH-471892',
      type: 'MI Şübhəsi',
      severity: 'CRITICAL',
      eta: 35,
      vitals: { hr: 142, spo2: 91, bp: '160/95' },
      bloodType: 'A+',
      age: 60,
      conditions: ['Hipertansiya', 'Diabet tip 2'],
      status: 'approaching',
      time: '03:07',
    },
    {
      id: 'GH-471743',
      type: 'Travma — Trafik qəzası',
      severity: 'HIGH',
      eta: 22,
      vitals: { hr: 118, spo2: 93, bp: '90/60' },
      bloodType: 'O-',
      age: 34,
      conditions: [],
      status: 'approaching',
      time: '02:42',
    },
  ])
  const [resources] = useState({
    beds: { total: 45, available: 8 },
    icu: { total: 12, available: 3 },
    or: { total: 4, available: 1 },
    doctors: { onDuty: 6, available: 4 },
    blood: { 'A+': 8, 'O-': 2, 'B+': 5, 'AB+': 3 },
  })
  const [activeTab, setActiveTab] = useState('alerts')

  useEffect(() => {
    if (isEmergencyActive && incident) {
      const newAlert = {
        id: incident.id,
        type: triageResult ? triageResult.possibleConditions[0] : 'Güman edilən MI',
        severity: 'CRITICAL',
        eta: 35,
        vitals: { hr: 142, spo2: 91, bp: '160/95' },
        bloodType: 'A+',
        age: 60,
        conditions: ['Hipertansiya'],
        status: 'approaching',
        time: incident.reportedAt,
      }
      setAlerts(prev => [newAlert, ...prev.filter(a => a.id !== incident.id)])
    }
  }, [isEmergencyActive, incident])

  return (
    <div className="flex flex-col min-h-screen pb-20 px-4 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-lg font-bold text-white">Xəstəxana Paneli</h1>
          <p className="text-xs text-gray-500">Şuşa Rayon Xəstəxanası</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell size={18} className="text-gray-400" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] flex items-center justify-center text-white">
                {alerts.length}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Resource Overview */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        <ResourceMini
          label="Çarpayı"
          value={resources.beds.available}
          total={resources.beds.total}
          color={resources.beds.available < 5 ? 'text-red-400' : 'text-green-400'}
          icon="🛏️"
        />
        <ResourceMini
          label="RYB"
          value={resources.icu.available}
          total={resources.icu.total}
          color={resources.icu.available < 3 ? 'text-orange-400' : 'text-green-400'}
          icon="💉"
        />
        <ResourceMini
          label="Ə.M."
          value={resources.or.available}
          total={resources.or.total}
          color={resources.or.available === 0 ? 'text-red-400' : 'text-yellow-400'}
          icon="🔬"
        />
        <ResourceMini
          label="Həkim"
          value={resources.doctors.available}
          total={resources.doctors.onDuty}
          color="text-blue-400"
          icon="👨‍⚕️"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900/60 p-1 rounded-xl mb-5">
        {['alerts', 'blood', 'stats'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all relative ${
              activeTab === tab ? 'bg-red-600 text-white' : 'text-gray-500'
            }`}
          >
            {tab === 'alerts' ? 'Pre-Alertlər' : tab === 'blood' ? 'Qan Bankı' : 'Statistika'}
            {tab === 'alerts' && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] flex items-center justify-center text-white">
                {alerts.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'alerts' && (
        <div className="space-y-3 animate-fade-in">
          {alerts.map(alert => (
            <PreAlertCard key={alert.id} alert={alert} />
          ))}
          {alerts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Building2 size={32} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Aktiv pre-alert yoxdur</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'blood' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Droplets size={14} className="text-red-400" />
              Qan Ehtiyatı
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(resources.blood).map(([type, units]) => (
                <BloodTypeCard key={type} type={type} units={units} />
              ))}
            </div>
          </div>

          <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Yaxın Qan Donorları</h3>
            {[
              { name: 'Rauf Əliyev', type: 'O-', distance: '2.1 km', available: true },
              { name: 'Leyla Hüseynova', type: 'A+', distance: '0.8 km', available: true },
              { name: 'Tural Məmmədov', type: 'B+', distance: '3.4 km', available: false },
            ].map((donor, i) => (
              <div key={i} className="flex items-center justify-between py-2.5 border-b border-gray-800/50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    donor.available ? 'bg-red-900/50 text-red-400' : 'bg-gray-800 text-gray-500'
                  }`}>
                    {donor.type}
                  </div>
                  <div>
                    <p className="text-sm text-white">{donor.name}</p>
                    <p className="text-xs text-gray-500">{donor.distance}</p>
                  </div>
                </div>
                {donor.available && (
                  <button className="text-xs bg-red-900/40 border border-red-800/40 text-red-400 px-3 py-1 rounded-lg">
                    Çağır
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-2 gap-3">
            <StatBox label="Bu gün hadisə" value="7" sub="+2 dünən" color="text-white" />
            <StatBox label="Ortalama ETA" value="38 dəq" sub="Ambulans" color="text-orange-400" />
            <StatBox label="Responder ETA" value="6 dəq" sub="Ortalama" color="text-green-400" />
            <StatBox label="Xilas edildi" value="5" sub="Bu gün" color="text-blue-400" />
          </div>

          <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp size={14} className="text-green-400" />
              Həftəlik Hadisə Trendi
            </h3>
            <WeeklyChart />
          </div>

          <div className="bg-gray-900/60 rounded-2xl border border-gray-800/50 p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Ən Çox Rastlanan</h3>
            {[
              { condition: 'Kardiovaskulyar', count: 34, pct: 40 },
              { condition: 'Travma', count: 22, pct: 26 },
              { condition: 'İnme', count: 15, pct: 18 },
              { condition: 'Tənəffüs', count: 13, pct: 16 },
            ].map(({ condition, count, pct }) => (
              <div key={condition} className="mb-2.5">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-300">{condition}</span>
                  <span className="text-gray-500">{count} ({pct}%)</span>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PreAlertCard({ alert }) {
  const [expanded, setExpanded] = useState(alert.severity === 'CRITICAL')
  const severityColors = {
    CRITICAL: { bg: 'bg-red-950/50', border: 'border-red-900/50', badge: 'text-red-400' },
    HIGH: { bg: 'bg-orange-950/40', border: 'border-orange-900/40', badge: 'text-orange-400' },
  }
  const c = severityColors[alert.severity] || severityColors.HIGH

  return (
    <div className={`${c.bg} border ${c.border} rounded-2xl p-4`}>
      <div className="flex items-start justify-between mb-2" onClick={() => setExpanded(!expanded)}>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-bold ${c.badge}`}>{alert.severity}</span>
            <span className="text-[10px] text-gray-500">{alert.id}</span>
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
          </div>
          <p className="text-sm font-semibold text-white">{alert.type}</p>
        </div>
        <div className="text-right shrink-0 ml-2">
          <p className="text-lg font-black text-white">{alert.eta}</p>
          <p className="text-[10px] text-gray-500">dəq</p>
        </div>
      </div>

      <div className="flex gap-2 mb-3">
        <VitalBadge label="HR" value={`${alert.vitals.hr}`} unit="bpm" critical={alert.vitals.hr > 120} />
        <VitalBadge label="SpO₂" value={`${alert.vitals.spo2}`} unit="%" critical={alert.vitals.spo2 < 92} />
        <VitalBadge label="KB" value={alert.vitals.bp} unit="mmHg" />
        <VitalBadge label="Qan" value={alert.bloodType} unit="" special />
      </div>

      {expanded && (
        <div className="animate-fade-in space-y-3">
          <div className="bg-gray-900/50 rounded-xl p-3">
            <p className="text-xs text-gray-400 mb-1">Xəstə məlumatları</p>
            <div className="flex gap-3">
              <div className="text-center">
                <p className="text-sm font-bold text-white">{alert.age}</p>
                <p className="text-[10px] text-gray-500">yaş</p>
              </div>
              <div>
                <p className="text-xs text-gray-300">Xronik xəstəliklər:</p>
                {alert.conditions.length > 0
                  ? alert.conditions.map(c => (
                    <span key={c} className="text-[10px] text-orange-400 bg-orange-950/30 px-1.5 py-0.5 rounded mr-1">{c}</span>
                  ))
                  : <span className="text-[10px] text-gray-500">Yoxdur</span>
                }
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button className="bg-green-900/40 border border-green-800/40 text-green-400 rounded-xl py-2.5 text-xs font-medium">
              Hazırla ✓
            </button>
            <button className="bg-blue-900/40 border border-blue-800/40 text-blue-400 rounded-xl py-2.5 text-xs font-medium">
              Detallı
            </button>
            <button className="bg-gray-800 border border-gray-700 text-gray-400 rounded-xl py-2.5 text-xs font-medium">
              Transfer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function VitalBadge({ label, value, unit, critical, special }) {
  return (
    <div className={`flex-1 rounded-lg p-1.5 text-center ${
      critical ? 'bg-red-950/50' : special ? 'bg-red-900/30' : 'bg-gray-900/50'
    }`}>
      <p className={`text-xs font-bold ${critical ? 'text-red-400' : special ? 'text-red-300' : 'text-white'}`}>
        {value}
      </p>
      <p className="text-[9px] text-gray-600">{label}</p>
    </div>
  )
}

function ResourceMini({ label, value, total, color, icon }) {
  return (
    <div className="bg-gray-900/60 border border-gray-800/50 rounded-xl p-2 text-center">
      <span className="text-lg">{icon}</span>
      <p className={`text-base font-black ${color}`}>{value}</p>
      <p className="text-[9px] text-gray-600">{label}</p>
      <p className="text-[9px] text-gray-700">/{total}</p>
    </div>
  )
}

function StatBox({ label, value, sub, color }) {
  return (
    <div className="bg-gray-900/60 border border-gray-800/50 rounded-xl p-3 text-center">
      <p className={`text-2xl font-black ${color}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{label}</p>
      <p className="text-[10px] text-gray-600">{sub}</p>
    </div>
  )
}

function BloodTypeCard({ type, units }) {
  const low = units <= 3
  return (
    <div className={`rounded-xl p-3 flex items-center gap-3 ${
      low ? 'bg-red-950/40 border border-red-900/40' : 'bg-gray-900/60 border border-gray-800/50'
    }`}>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm ${
        low ? 'bg-red-900/50 text-red-300' : 'bg-gray-800 text-white'
      }`}>
        {type}
      </div>
      <div>
        <p className={`text-lg font-black ${low ? 'text-red-400' : 'text-white'}`}>{units}</p>
        <p className="text-[10px] text-gray-500">vahid {low ? '⚠ Az' : ''}</p>
      </div>
    </div>
  )
}

function WeeklyChart() {
  const days = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B']
  const counts = [5, 7, 4, 9, 6, 11, 7]
  const max = Math.max(...counts)

  return (
    <div className="flex items-end gap-1.5 h-24">
      {days.map((day, i) => (
        <div key={day} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-sm bg-red-600/70 transition-all"
            style={{ height: `${(counts[i] / max) * 72}px` }}
          />
          <p className="text-[9px] text-gray-500">{day}</p>
          <p className="text-[9px] text-gray-400">{counts[i]}</p>
        </div>
      ))}
    </div>
  )
}
