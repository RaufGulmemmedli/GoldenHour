import { useEffect } from 'react'
import { useEmergencyStore } from './store/emergencyStore'
import BottomNav from './components/BottomNav'
import HomePage from './pages/HomePage'
import EmergencyPage from './pages/EmergencyPage'
import VitalsPage from './pages/VitalsPage'
import TrackingPage from './pages/TrackingPage'
import ResponderPage from './pages/ResponderPage'
import HospitalPage from './pages/HospitalPage'
import SplashScreen from './components/SplashScreen'
import { useState } from 'react'

function App() {
  const { currentView, isEmergencyActive, setView } = useEmergencyStore()
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2800)
    return () => clearTimeout(timer)
  }, [])

  const renderView = () => {
    const view = isEmergencyActive && currentView === 'home' ? 'emergency' : currentView
    switch (view) {
      case 'home': return <HomePage />
      case 'emergency': return <EmergencyPage />
      case 'vitals': return <VitalsPage />
      case 'tracking': return <TrackingPage />
      case 'responder': return <ResponderPage />
      case 'hospital': return <HospitalPage />
      default: return <HomePage />
    }
  }

  if (showSplash) return <SplashScreen />

  return (
    <div className="min-h-screen bg-[#0d1117] max-w-md mx-auto relative overflow-x-hidden">
      {/* Emergency Banner */}
      {isEmergencyActive && currentView !== 'emergency' && (
        <button
          onClick={() => setView('emergency')}
          className="fixed top-0 left-0 right-0 max-w-md mx-auto z-50 bg-red-600 text-white text-xs font-bold py-2.5 flex items-center justify-center gap-2"
        >
          <span className="w-2 h-2 bg-white rounded-full animate-ping" />
          TƏCİLİ HADİSƏ AKTİVDİR — Toxun
        </button>
      )}

      <main className={`${isEmergencyActive && currentView !== 'emergency' ? 'pt-9' : ''}`}>
        {renderView()}
      </main>
      <BottomNav />
    </div>
  )
}

export default App
