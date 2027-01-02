import { useEffect, useRef, type PointerEvent } from 'react'

const radius = 44
/** Touch movement. Shown on coarse pointers only. Keyboard and the object list cover the same ground. */
export function Stick({ value }: { value: { x: number; y: number } }) {
  const knob = useRef<HTMLElement>(null)
  const held = useRef<number | null>(null)
  function set(x: number, y: number) {
    const k = radius / Math.max(radius, Math.hypot(x, y))
    value.x = (x * k) / radius
    value.y = (y * k) / radius
    if (knob.current) knob.current.style.transform = `translate(${x * k}px, ${y * k}px)`
  }
  useEffect(
    () => () => {
      value.x = value.y = 0
    },
    [value],
  )
  function track(e: PointerEvent<HTMLDivElement>) {
    if (held.current !== e.pointerId) return
    const r = e.currentTarget.getBoundingClientRect()
    set(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
  }
  function end(e: PointerEvent) {
    if (held.current !== e.pointerId) return
    held.current = null
    set(0, 0)
  }
  return (
    <div
      className="stick"
      aria-hidden="true"
      onPointerDown={(e) => {
        if (held.current !== null) return
        held.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        track(e)
      }}
      onPointerMove={track}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <i ref={knob} />
    </div>
  )
}
