import { useEffect, useRef } from 'react'

export default function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    let w = 0, h = 0

    // Data streams
    const streamColors = [
      { r: 0, g: 240, b: 255 },   // cyan
      { r: 255, g: 0, b: 229 },    // pink
      { r: 255, g: 214, b: 0 },    // yellow
      { r: 0, g: 255, b: 136 },    // green
    ]
    const streams: {
      x: number; speed: number; chars: string[]; offset: number;
      baseAlpha: number; color: { r: number; g: number; b: number };
      fontSize: number; charChangeRate: number
    }[] = []
    const streamChars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン<>{}[]=/\\|#@$%&*?~^'

    // Horizontal glitch lines
    const glitchLines: { y: number; width: number; speed: number; alpha: number; color: string }[] = []

    const resize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
      initStreams()
      initGlitch()
    }

    const initStreams = () => {
      streams.length = 0
      const count = Math.floor(w / 18)
      for (let i = 0; i < count; i++) {
        const charCount = Math.floor(Math.random() * 18) + 8
        const chars: string[] = []
        for (let j = 0; j < charCount; j++) {
          chars.push(streamChars[Math.floor(Math.random() * streamChars.length)])
        }
        const color = streamColors[Math.floor(Math.random() * streamColors.length)]
        streams.push({
          x: (i * 18) + Math.random() * 10,
          speed: Math.random() * 1.8 + 0.3,
          chars,
          offset: Math.random() * h,
          baseAlpha: Math.random() * 0.35 + 0.1,
          color,
          fontSize: Math.random() > 0.85 ? 13 : 11,
          charChangeRate: Math.random() * 0.04 + 0.01,
        })
      }
    }

    const initGlitch = () => {
      glitchLines.length = 0
      for (let i = 0; i < 6; i++) {
        glitchLines.push({
          y: Math.random() * h,
          width: Math.random() * 300 + 50,
          speed: Math.random() * 2 + 0.5,
          alpha: Math.random() * 0.06 + 0.02,
          color: Math.random() > 0.5 ? '0,240,255' : '255,0,229',
        })
      }
    }

    const drawPerspectiveGrid = (time: number) => {
      const horizon = h * 0.35
      const gridSpacing = 40
      const scrollOffset = (time * 0.02) % gridSpacing

      // Horizontal lines with perspective
      ctx.lineWidth = 0.6
      for (let i = 0; i < 30; i++) {
        const t = i / 30
        const y = horizon + (h - horizon) * (t * t) // quadratic for perspective
        const alpha = t * 0.12
        ctx.strokeStyle = `rgba(0,240,255,${alpha})`
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // Vertical lines converging to horizon center
      const cx = w / 2
      const lineCount = 24
      for (let i = -lineCount; i <= lineCount; i++) {
        const x = cx + i * gridSpacing
        const alpha = (1 - Math.abs(i) / lineCount) * 0.1
        ctx.strokeStyle = `rgba(0,240,255,${alpha})`
        ctx.beginPath()
        ctx.moveTo(cx + i * 3, horizon) // converge point
        ctx.lineTo(x + i * 2, h)
        ctx.stroke()
      }

      // Horizon glow line
      const glowGrad = ctx.createLinearGradient(0, horizon - 2, 0, horizon + 2)
      glowGrad.addColorStop(0, 'rgba(0,240,255,0)')
      glowGrad.addColorStop(0.5, 'rgba(0,240,255,0.15)')
      glowGrad.addColorStop(1, 'rgba(0,240,255,0)')
      ctx.fillStyle = glowGrad
      ctx.fillRect(0, horizon - 8, w, 16)
    }

    const drawDataStreams = (time: number) => {
      const { r, g, b } = streamColors[0] // fallback
      for (const s of streams) {
        s.offset += s.speed
        if (s.offset > h + 300) {
          s.offset = -s.chars.length * 16
          // Regenerate some chars on respawn
          for (let k = 0; k < s.chars.length; k++) {
            if (Math.random() < 0.3) {
              s.chars[k] = streamChars[Math.floor(Math.random() * streamChars.length)]
            }
          }
        }

        ctx.font = `${s.fontSize}px "JetBrains Mono", monospace`
        const cr = s.color.r, cg = s.color.g, cb = s.color.b

        for (let j = 0; j < s.chars.length; j++) {
          const y = s.offset + j * 16
          if (y < -20 || y > h + 20) continue

          // Fade: head is brightest, tail fades out with easing
          const t = j / s.chars.length
          const fade = j === 0 ? 1 : Math.pow(1 - t, 1.5)

          // Randomly change characters
          if (Math.random() < s.charChangeRate) {
            s.chars[j] = streamChars[Math.floor(Math.random() * streamChars.length)]
          }

          if (j === 0) {
            // Head: bright white-cyan core
            ctx.fillStyle = `rgba(255,255,255,${s.baseAlpha * 1.2})`
            ctx.shadowColor = `rgba(${cr},${cg},${cb},0.8)`
            ctx.shadowBlur = 8
            ctx.fillText(s.chars[j], s.x, y)
            ctx.shadowBlur = 0

            // Head glow halo
            ctx.fillStyle = `rgba(${cr},${cg},${cb},${s.baseAlpha * 0.4})`
            ctx.fillText(s.chars[j], s.x, y)
          } else if (j === 1) {
            // Second char: very bright
            ctx.fillStyle = `rgba(${cr},${cg},${cb},${s.baseAlpha * fade * 2.5})`
            ctx.fillText(s.chars[j], s.x, y)
          } else {
            // Trail: gradual fade with color
            ctx.fillStyle = `rgba(${cr},${cg},${cb},${s.baseAlpha * fade})`
            ctx.fillText(s.chars[j], s.x, y)
          }
        }
      }
    }

    const drawCornerBrackets = () => {
      const size = 30
      const margin = 20
      const alpha = 0.2
      ctx.strokeStyle = `rgba(0,240,255,${alpha})`
      ctx.lineWidth = 1

      // Top-left
      ctx.beginPath()
      ctx.moveTo(margin, margin + size)
      ctx.lineTo(margin, margin)
      ctx.lineTo(margin + size, margin)
      ctx.stroke()

      // Top-right
      ctx.beginPath()
      ctx.moveTo(w - margin - size, margin)
      ctx.lineTo(w - margin, margin)
      ctx.lineTo(w - margin, margin + size)
      ctx.stroke()

      // Bottom-left
      ctx.beginPath()
      ctx.moveTo(margin, h - margin - size)
      ctx.lineTo(margin, h - margin)
      ctx.lineTo(margin + size, h - margin)
      ctx.stroke()

      // Bottom-right
      ctx.beginPath()
      ctx.moveTo(w - margin - size, h - margin)
      ctx.lineTo(w - margin, h - margin)
      ctx.lineTo(w - margin, h - margin - size)
      ctx.stroke()
    }

    const drawGlitchLines = (time: number) => {
      for (const g of glitchLines) {
        g.y += g.speed
        if (g.y > h) {
          g.y = -10
          g.width = Math.random() * 300 + 50
        }

        // Only draw occasionally for glitch effect
        if (Math.sin(time * 0.003 + g.y) > 0.97) {
          ctx.fillStyle = `rgba(${g.color},${g.alpha})`
          ctx.fillRect(Math.random() * w, g.y, g.width, 1)
        }
      }
    }

    const drawCenterOrb = (time: number) => {
      const cx = w / 2
      const cy = h * 0.35
      const pulse = Math.sin(time * 0.001) * 0.3 + 0.7
      const radius = 80 * pulse

      // Outer glow
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 3)
      grad.addColorStop(0, `rgba(0,240,255,${0.06 * pulse})`)
      grad.addColorStop(0.5, `rgba(0,240,255,${0.02 * pulse})`)
      grad.addColorStop(1, 'rgba(0,240,255,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 3, 0, Math.PI * 2)
      ctx.fill()

      // Rotating ring
      const ringRadius = radius * 1.5
      const rotation = time * 0.0005
      ctx.strokeStyle = `rgba(0,240,255,${0.08 * pulse})`
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.ellipse(cx, cy, ringRadius, ringRadius * 0.3, rotation, 0, Math.PI * 2)
      ctx.stroke()

      // Second ring
      ctx.beginPath()
      ctx.ellipse(cx, cy, ringRadius * 0.7, ringRadius * 0.5, -rotation * 1.3, 0, Math.PI * 2)
      ctx.stroke()
    }

    const animate = (time: number) => {
      ctx.clearRect(0, 0, w, h)
      drawPerspectiveGrid(time)
      drawDataStreams(time)
      drawCenterOrb(time)
      drawGlitchLines(time)
      drawCornerBrackets()
      animId = requestAnimationFrame(animate)
    }

    resize()
    animId = requestAnimationFrame(animate)

    const onResize = () => resize()
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Subtle radial vignette */}
      <div className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 35%, transparent 30%, rgba(0,0,0,0.6) 100%)' }}
      />
    </div>
  )
}
