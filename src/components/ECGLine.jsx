import { useEffect, useRef } from 'react'

export default function ECGLine({ color = '#ef4444', height = 48, animated = true }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)
  const offsetRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const mid = H / 2

    const ecgSegment = (x, scale = 1) => {
      const pts = []
      pts.push([x, mid])
      pts.push([x + 5, mid])
      pts.push([x + 8, mid - 3 * scale])
      pts.push([x + 12, mid + 8 * scale])
      pts.push([x + 14, mid - 24 * scale])
      pts.push([x + 16, mid + 12 * scale])
      pts.push([x + 18, mid - 4 * scale])
      pts.push([x + 22, mid])
      pts.push([x + 26, mid + 4 * scale])
      pts.push([x + 30, mid])
      pts.push([x + 40, mid])
      return pts
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      const gradient = ctx.createLinearGradient(0, 0, W, 0)
      gradient.addColorStop(0, 'transparent')
      gradient.addColorStop(0.1, color)
      gradient.addColorStop(0.9, color)
      gradient.addColorStop(1, 'transparent')

      ctx.strokeStyle = gradient
      ctx.lineWidth = 2
      ctx.shadowColor = color
      ctx.shadowBlur = 6
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      ctx.beginPath()
      let drawn = false
      for (let x = -offsetRef.current % 40 - 40; x < W + 40; x += 40) {
        const pts = ecgSegment(x)
        pts.forEach(([px, py], i) => {
          if (!drawn) { ctx.moveTo(px, py); drawn = true }
          else ctx.lineTo(px, py)
        })
      }
      ctx.stroke()

      if (animated) {
        offsetRef.current = (offsetRef.current + 1.5) % 40
        animRef.current = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => cancelAnimationFrame(animRef.current)
  }, [color, animated])

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={height}
      className="w-full"
      style={{ height }}
    />
  )
}
