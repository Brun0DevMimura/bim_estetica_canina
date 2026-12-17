import { useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'

export default function BeforeAfterSlider() {
  const containerRef = useRef(null)
  const [percent, setPercent] = useState(50)
  const [dragging, setDragging] = useState(false)

  const updateFromClientX = (clientX) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const next = ((clientX - rect.left) / rect.width) * 100
    setPercent(Math.max(4, Math.min(96, next)))
  }

  const onPointerDown = (e) => {
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromClientX(e.clientX)
  }

  const onPointerMove = (e) => {
    if (!dragging) return
    updateFromClientX(e.clientX)
  }

  const onPointerUp = () => {
    setDragging(false)
  }

  const base = import.meta.env.BASE_URL

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="slider"
      aria-label="Comparar Antes e Depois do banho na BIM Estética Canina"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPercent((p) => Math.max(4, p - 5))
        if (e.key === 'ArrowRight') setPercent((p) => Math.min(96, p + 5))
      }}
      className="relative aspect-video w-full overflow-hidden rounded-[2rem] border border-[#FF4D8D]/25 bg-[#141416] shadow-2xl shadow-[#FF4D8D]/15 select-none cursor-ew-resize"
      style={{ touchAction: 'none' }}
    >
      {/* After Image (Full Background) */}
      <img
        src={`${base}before-after/after.jpg`}
        alt="Depois do banho na BIM Estética Canina"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Before Image (Clipped 1:1 with pointer) */}
      <img
        src={`${base}before-after/before.jpg`}
        alt="Antes do banho com espuma na BIM Estética Canina"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
      />

      {/* Top Labels */}
      <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-[#141416]/75 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
        🫧 Antes • Espuma
      </span>
      <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-[#FF4D8D] px-3.5 py-1.5 text-xs font-bold text-white shadow-md">
        ✨ Depois • BIM
      </span>

      {/* Divider Line + Tactile Handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_14px_rgba(0,0,0,0.45)]"
        style={{ left: `${percent}%` }}
      >
        <div
          className={`absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#FF4D8D] text-white shadow-lg transition-transform duration-150 ${
            dragging ? 'scale-95' : 'scale-100'
          }`}
        >
          <MoveHorizontal className="h-5 w-5" />
        </div>
      </div>
    </div>
  )
}
