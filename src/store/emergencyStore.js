import { create } from 'zustand'

export const useEmergencyStore = create((set, get) => ({
  currentView: 'home',
  activeRole: 'citizen',
  incident: null,
  triageResult: null,
  vitals: {
    heartRate: 88,
    spo2: 97,
    respiratoryRate: 16,
    bloodPressure: '120/80',
    temperature: 36.6,
    ecgNormal: true,
  },
  responders: [
    { id: 1, name: 'Dr. Əli Hüseynov', role: 'Həkim', distance: 1.2, eta: 4, lat: 39.777, lng: 47.702, accepted: false },
    { id: 2, name: 'Feldşer Aytən Məmmədova', role: 'Feldşer', distance: 2.8, eta: 7, lat: 39.774, lng: 47.710, accepted: false },
    { id: 3, name: 'Tibb Bacısı Nigar', role: 'Tibb Bacısı', distance: 3.5, eta: 9, lat: 39.780, lng: 47.695, accepted: false },
  ],
  notifications: [],
  isEmergencyActive: false,
  emergencyStep: 0,

  setView: (view) => set({ currentView: view }),
  setRole: (role) => set({ activeRole: role }),

  triggerEmergency: () => {
    const incidentId = 'GH-' + Date.now().toString().slice(-6)
    set({
      isEmergencyActive: true,
      emergencyStep: 1,
      incident: {
        id: incidentId,
        reportedAt: new Date().toLocaleTimeString('az-AZ'),
        location: 'Füzuli rayonu, Heydər Əliyev küç. 14',
        status: 'Active',
        severity: 'CRITICAL',
      },
      currentView: 'emergency',
    })

    setTimeout(() => {
      set({ triageResult: {
        severity: 'CRITICAL',
        possibleConditions: ['Miokard İnfarktı (MI)', 'Güman edilən ACS', 'Hipertansif Kriz'],
        immediateActions: [
          '300mg Aspirin çeynəyin (əgər əksi göstərici yoxdursa)',
          'Rahat uzanın, hərəkətsiz qalın',
          'Dar geyimləri çıxarın, nəfəs alın',
          'Başqa dərman istifadə etməyin',
        ],
        doNotDo: ['Yemək yeməyin', 'Gəzməyin', 'Panikaçı olmayın'],
        estimatedTimeToAction: 6,
        requiresAmbulance: true,
        confidence: 0.94,
      }, emergencyStep: 2 })
    }, 2000)

    setTimeout(() => {
      set(state => ({
        responders: state.responders.map((r, i) => i === 0 ? { ...r, accepted: true } : r),
        emergencyStep: 3,
      }))
    }, 4000)
  },

  resolveEmergency: () => {
    set({
      isEmergencyActive: false,
      emergencyStep: 0,
      incident: null,
      triageResult: null,
      currentView: 'home',
    })
  },

  updateVitals: (vitals) => set({ vitals }),

  simulateCriticalVital: () => {
    set(state => ({
      vitals: { ...state.vitals, heartRate: 142, spo2: 91 }
    }))
    setTimeout(() => {
      const store = get()
      if (!store.isEmergencyActive) {
        store.triggerEmergency()
      }
    }, 1500)
  },
}))
