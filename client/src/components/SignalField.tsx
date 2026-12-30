import { useEffect, useRef } from 'react'

interface SignalFieldProps {
  /** Centre of the arcs as a fraction of width and height, e.g. [0.5, 0] for the middle of the top edge */
  origin?: [number, number]
  /** Dots inside this shape stay lit */
  shape?: 'shield' | '404'
  /** Every new value sends one bright ring through the field */
  pulse?: string
}

const RING_GAP = 13
const FRAME_MS = 1000 / 30
const LEVELS = 8

/** Draws the shape in white on its own canvas and returns a lookup for its pixels. */
function shapeMask(shape: SignalFieldProps['shape'], width: number, height: number) {
  if (!shape) return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.fillStyle = '#fff'
  if (shape === 'shield') {
    // The shield of the logo; it spans 8–44 by 8–53.5 in the logo's coordinates.
    const scale = Math.min(width / 70, height / 74)
    context.translate(width / 2 - 26 * scale, height / 2 - 30 * scale)
    context.scale(scale, scale)
    context.fill(new Path2D('M26 8 L44 14.5 V29 C44 41 36.3 49.6 26 53.5 C15.7 49.6 8 41 8 29 V14.5 Z'))
    context.globalCompositeOperation = 'destination-out'
    context.lineWidth = 5
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.stroke(new Path2D('M18 30 L24 36 L34.5 24.5'))
  } else {
    context.font = `800 ${Math.min(height * 0.8, width * 0.5)}px "Host Grotesk Variable", sans-serif`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(shape, width / 2, height * 0.54)
  }
  const { data } = context.getImageData(0, 0, width, height)
  return (x: number, y: number) => data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 127
}

/**
 * The signature graphic: dots on concentric arcs, like the signal arcs of the logo, with waves running outwards.
 * The dots use the CSS text colour. Purely decorative, so it is hidden from assistive technology.
 */
export function SignalField({ origin: [originX, originY] = [0.5, 0.5], shape, pulse }: SignalFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pulseStart = useRef(-Infinity)
  const firstPulse = useRef(pulse)

  useEffect(() => {
    if (pulse !== firstPulse.current) pulseStart.current = performance.now()
  }, [pulse])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')

    let dots: { x: number; y: number; radius: number; angle: number; lit: boolean }[] = []
    let size = { width: 0, height: 0 }
    let frame = 0
    let last = 0
    let visible = false

    function layout() {
      const width = Math.round(canvas!.clientWidth)
      const height = Math.round(canvas!.clientHeight)
      if (width === 0 || height === 0) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = width * ratio
      canvas!.height = height * ratio
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      size = { width, height }

      const mask = shapeMask(shape, width, height)
      const gap = shape ? 9 : RING_GAP
      const centerX = originX * width
      const centerY = originY * height
      const reach = Math.hypot(Math.max(centerX, width - centerX), Math.max(centerY, height - centerY))
      dots = []
      for (let radius = gap; radius < reach; radius += gap) {
        const count = Math.round((2 * Math.PI * radius) / gap)
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * 2 * Math.PI
          const x = centerX + Math.cos(angle) * radius
          const y = centerY + Math.sin(angle) * radius
          if (x < 0 || y < 0 || x >= width || y >= height) continue
          dots.push({ x, y, radius, angle, lit: mask?.(x, y) ?? false })
        }
      }
    }

    function draw(now: number) {
      const time = still.matches ? 4 : now / 1000
      const ring = still.matches ? -1000 : (now - pulseStart.current) * 0.55
      context!.clearRect(0, 0, size.width, size.height)
      context!.fillStyle = getComputedStyle(canvas!).color

      // Dots with a similar brightness share one path, which keeps drawing thousands of them cheap.
      const batches = Array.from({ length: LEVELS }, () => new Path2D())
      for (const dot of dots) {
        const wave = Math.max(0, Math.sin(dot.radius * 0.028 - time * 0.9)) ** 3
        const drift = 0.55 + 0.45 * Math.sin(dot.angle * 3 + dot.radius * 0.006 + time * 0.15)
        const flash = Math.exp(-(((dot.radius - ring) / 38) ** 2))
        const level = dot.lit ? 0.82 + 0.18 * wave : Math.min(1, 0.1 + wave * drift * (shape ? 0.3 : 0.62) + flash * 0.7)
        const dotRadius = (shape ? 0.9 : 1) + level * (shape ? 2.3 : 2.9)
        const batch = batches[Math.min(LEVELS - 1, Math.floor(level * LEVELS))]
        batch.moveTo(dot.x + dotRadius, dot.y)
        batch.arc(dot.x, dot.y, dotRadius, 0, 2 * Math.PI)
      }
      batches.forEach((batch, index) => {
        context!.globalAlpha = (index + 1) / LEVELS
        context!.fill(batch)
      })
    }

    function loop(now: number) {
      if (now - last >= FRAME_MS) {
        last = now
        draw(now)
      }
      frame = requestAnimationFrame(loop)
    }

    // Runs only while the field is on screen, and not at all if the person prefers less motion.
    function update() {
      cancelAnimationFrame(frame)
      if (still.matches) draw(0)
      else if (visible) frame = requestAnimationFrame(loop)
    }

    function redraw() {
      layout()
      draw(performance.now())
    }

    const resize = new ResizeObserver(redraw)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    resize.observe(canvas)
    intersection.observe(canvas)
    still.addEventListener('change', update)
    // The 404 shape is text, so it needs the web font
    if (shape === '404') document.fonts.load('800 100px "Host Grotesk Variable"').then(redraw, () => {})

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      intersection.disconnect()
      still.removeEventListener('change', update)
    }
  }, [originX, originY, shape])

  return <canvas ref={canvasRef} className="signal-field" aria-hidden="true" />
}
