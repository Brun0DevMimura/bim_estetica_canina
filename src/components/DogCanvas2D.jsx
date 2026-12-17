import { useEffect, useRef } from 'react'
import { scrollState } from '../store/scrollState'

const TOTAL_FRAMES = 48
const BASE = import.meta.env.BASE_URL
const FRAME_URLS = Array.from({ length: TOTAL_FRAMES }, (_, i) => {
  const num = String(i + 1).padStart(3, '0')
  return `${BASE}frames/shake/frame-${num}.webp?v=6`
})

function findNearestLoaded(images, targetIdx) {
  if (images[targetIdx]?.complete && images[targetIdx].naturalWidth > 0) {
    return images[targetIdx]
  }
  for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
    const right = targetIdx + offset
    if (right < TOTAL_FRAMES && images[right]?.complete && images[right].naturalWidth > 0) {
      return images[right]
    }
    const left = targetIdx - offset
    if (left >= 0 && images[left]?.complete && images[left].naturalWidth > 0) {
      return images[left]
    }
  }
  return null
}

export default function DogCanvas2D() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const images = new Array(TOTAL_FRAMES).fill(null)

    let width = window.innerWidth
    let height = window.innerHeight
    let lastResizeHeight = height

    const resize = () => {
      const nextW = window.innerWidth
      const nextH = window.innerHeight
      // Filter mobile URL-bar micro-resizes (< 150px height only)
      if (nextW === width && Math.abs(nextH - lastResizeHeight) < 150) return
      width = nextW
      height = nextH
      lastResizeHeight = nextH

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
    }

    // Initial sizing
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    window.addEventListener('resize', resize, { passive: true })

    // 4-Wave Progressive Frame Loader
    const loadFrame = (idx) => {
      if (images[idx]) return
      const img = new Image()
      img.decoding = 'async'
      img.src = FRAME_URLS[idx]
      images[idx] = img
    }

    // Wave 1: instant first frame
    loadFrame(0)
    // Wave 2: stride keyframes every 6 frames for instant scrubbing anywhere
    for (let i = 6; i < TOTAL_FRAMES; i += 6) loadFrame(i)
    // Wave 3: remaining frames in parallel
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (i % 6 !== 0) loadFrame(i)
    }

    // Smooth mouse parallax tracking
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (e) => {
      pointer.targetX = (e.clientX / width) * 2 - 1
      pointer.targetY = (e.clientY / height) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    // Animation state
    let currentFrame = 0
    let curPosX = 0
    let curPosY = 0
    let curScale = 1
    let rafId

    const render = (now) => {
      const t = now * 0.001
      const isMobile = width < 768

      // Lerp mouse parallax
      pointer.x += (pointer.targetX - pointer.x) * 0.08
      pointer.y += (pointer.targetY - pointer.y) * 0.08

      // Scrub frame smoothly (or snap directly under prefers-reduced-motion so all frames still work!)
      const targetFrame = scrollState.overallProgress * (TOTAL_FRAMES - 1)
      currentFrame = prefersReduced
        ? targetFrame
        : currentFrame + (targetFrame - currentFrame) * 0.14

      const frameIdx = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(currentFrame)))
      const img = findNearestLoaded(images, frameIdx)

      // Smoothly follow GSAP choreography coordinates
      const targetX = scrollState.posX
      const targetY = scrollState.posY
      const targetScale = scrollState.scale

      if (prefersReduced) {
        curPosX = targetX
        curPosY = targetY
        curScale = targetScale
      } else {
        curPosX += (targetX - curPosX) * 0.1
        curPosY += (targetY - curPosY) * 0.1
        curScale += (targetScale - curScale) * 0.1
      }

      ctx.clearRect(0, 0, width, height)

      if (img) {
        const aspect = img.naturalWidth / img.naturalHeight // 16:9
        const baseHeight = isMobile ? Math.min(height * 0.46, 390) : Math.min(height * 0.72, 660)
        const drawH = baseHeight * curScale
        const drawW = drawH * aspect

        // Map normalized scrollState.posX (-2..+2) to responsive screen pixels
        const xSpread = isMobile ? width * 0.08 : width * 0.16
        const ySpread = height * 0.12
        const parallaxX = isMobile ? 0 : pointer.x * 22
        const parallaxY = isMobile ? 0 : pointer.y * 14
        const idleFloatY = prefersReduced ? 0 : Math.sin(t * 1.5) * 6

        const cx = width * 0.5 + curPosX * xSpread + parallaxX
        const cy = height * 0.52 - curPosY * ySpread + parallaxY + idleFloatY
        const tilt = isMobile || prefersReduced ? 0 : pointer.x * 0.035

        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(tilt)
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
        ctx.restore()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-20 pointer-events-none"
      aria-hidden="true"
    />
  )
}
