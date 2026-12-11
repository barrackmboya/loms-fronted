// Draw-to-sign canvas for the application forms.
//
// The canvas is a progressive enhancement: the typed signature field remains
// the accessible, keyboard-friendly path, while this gives applicants the
// familiar "sign here" experience. The resulting PNG data URL is stored on the
// form so it can be included in the downloaded PDF.

import { useCallback, useEffect, useRef, useState } from 'react'
import { Eraser, PenLine } from 'lucide-react'

const CANVAS_WIDTH = 640
const CANVAS_HEIGHT = 180

export function SignaturePad({
  value,
  onChange,
  disabled = false,
  label = 'Draw your signature',
  hint = 'Use a mouse, finger or stylus. The typed signature above remains valid if you prefer not to draw.',
  className = '',
}) {
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef(null)
  const [hasInk, setHasInk] = useState(Boolean(value))

  const getContext = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return null
    // jsdom (used by the component tests) has no canvas backend and logs a
    // "not implemented" error instead of throwing; skip it there.
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return null
    try {
      return canvas.getContext('2d')
    } catch {
      return null
    }
  }, [])

  // Render an existing signature (e.g. after resuming a saved draft).
  useEffect(() => {
    const ctx = getContext()
    if (!ctx) return
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    if (!value) {
      setHasInk(false)
      return
    }
    setHasInk(true)
    if (typeof value === 'string' && value.startsWith('data:image')) {
      const image = new Image()
      image.onload = () => {
        ctx.drawImage(image, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      }
      image.src = value
    }
  }, [value, getContext])

  const pointFromEvent = (event) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const scaleX = CANVAS_WIDTH / (rect.width || CANVAS_WIDTH)
    const scaleY = CANVAS_HEIGHT / (rect.height || CANVAS_HEIGHT)
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    }
  }

  const emitChange = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      onChange?.(canvas.toDataURL('image/png'))
    } catch {
      // Canvas export can fail in restricted environments; the typed signature
      // is still submitted, so this is non-fatal.
    }
  }, [onChange])

  const start = (event) => {
    if (disabled) return
    const ctx = getContext()
    const point = pointFromEvent(event)
    if (!ctx || !point) return

    if (event.currentTarget.setPointerCapture) {
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // ignore unsupported pointer capture
      }
    }

    drawingRef.current = true
    lastPointRef.current = point
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#111827'
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
    ctx.lineTo(point.x + 0.01, point.y + 0.01)
    ctx.stroke()
    setHasInk(true)
  }

  const move = (event) => {
    if (!drawingRef.current || disabled) return
    const ctx = getContext()
    const point = pointFromEvent(event)
    if (!ctx || !point || !lastPointRef.current) return
    ctx.beginPath()
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y)
    ctx.lineTo(point.x, point.y)
    ctx.stroke()
    lastPointRef.current = point
  }

  const end = () => {
    if (!drawingRef.current) return
    drawingRef.current = false
    lastPointRef.current = null
    emitChange()
  }

  const clear = () => {
    if (disabled) return
    const ctx = getContext()
    if (ctx) ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    setHasInk(false)
    onChange?.('')
  }

  return (
    <div className={`pdf-signature ${className}`}>
      <div className="pdf-signature__header">
        <span className="pdf-signature__label">
          <PenLine className="h-4 w-4" aria-hidden="true" />
          {label}
        </span>
        <button
          type="button"
          onClick={clear}
          disabled={disabled || !hasInk}
          className="pdf-signature__clear no-print"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" /> Clear
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="pdf-signature__canvas"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onPointerLeave={end}
        aria-label={`${label}. Draw with a mouse, finger or stylus, or use the typed signature field instead.`}
        aria-disabled={disabled}
        role="img"
        style={{ touchAction: 'none' }}
      />

      {!hasInk && !disabled && (
        <p className="pdf-signature__placeholder" aria-hidden="true">Sign here</p>
      )}
      {hint && <p className="pdf-signature__hint">{hint}</p>}
    </div>
  )
}

export default SignaturePad
