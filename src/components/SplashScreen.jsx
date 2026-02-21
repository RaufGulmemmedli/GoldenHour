import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'

export default function SplashScreen() {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    setTimeout(() => setPhase(1), 400)
    setTimeout(() => setPhase(2), 1200)
    setTimeout(() => setPhase(3), 2000)
  }, [])

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col items-center justify-center max-w-md mx-auto">
      {/* ECG Background */}
      <div className="absolute inset-0 overflow-hidden opacity-5">
        <svg width="100%" height="100%" className="absolute">
          {Array.from({ length: 8 }, (_, i) => (
            <polyline
              key={i}
              points={`0,${60 + i * 80} 80,${60 + i * 80} 100,${40 + i * 80} 110,${100 + i * 80} 120,${10 + i * 80} 130,${90 + i * 80} 140,${50 + i * 80} 160,${60 + i * 80} 400,${60 + i * 80}`}
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      {/* Logo */}
      <div className={`transition-all duration-700 ${phase >= 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-red-600/20 rounded-3xl blur-2xl scale-150" />
          <div className="relative w-24 h-24 bg-gradient-to-br from-red-600 to-red-900 rounded-3xl flex items-center justify-center shadow-2xl">
            <Heart size={44} className="text-white fill-white animate-heartbeat" />
          </div>
        </div>
      </div>

      {/* Text */}
      <div className={`text-center transition-all duration-700 delay-300 ${phase >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h1 className="text-4xl font-black text-white tracking-tight mb-1">
          Golden<span className="text-red-500">Hour</span>
        </h1>
        <p className="text-gray-400 text-sm">AI-Powered Emergency Response</p>
      </div>

      {/* Tagline */}
      <div className={`mt-8 transition-all duration-700 delay-500 ${phase >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <p className="text-gray-600 text-xs text-center tracking-widest uppercase">
          Hər saniyə əhəmiyyətlidir
        </p>
      </div>

      {/* Loading */}
      <div className={`mt-12 transition-all duration-500 delay-700 ${phase >= 2 ? 'opacity-100' : 'opacity-0'}`}>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-2 h-2 bg-red-600 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>

      {/* Version */}
      <div className="absolute bottom-8 text-gray-700 text-xs">
        v1.0 MVP • Hackathon 2025
      </div>
    </div>
  )
}
