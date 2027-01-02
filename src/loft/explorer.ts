import * as T from 'three'
import type { Prefs } from './prefs'
import { Spring } from './spring'
import { body, move, safe, type Spot } from './walk'

export type Controls = { keys: Set<string>; stick: { x: number; y: number }; prefs: Prefs }
export type View = { eye: T.Vector3; aim: T.Vector3 }
const reach = 2.6
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** Owns the camera. It is either walking or easing between the walker and one authored view. */
export function explorer(
  canvas: HTMLCanvasElement,
  camera: T.PerspectiveCamera,
  targets: T.Object3D[],
  controls: Controls,
) {
  const ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    look = new T.Object3D(),
    start = new T.Vector3(),
    dest = new T.Vector3(),
    way = new T.Vector3(),
    from = new T.Quaternion(),
    goal = new T.Quaternion(),
    turn = new T.Euler(0, 0, 0, 'YXZ')
  let spot: Spot = safe(controls.prefs.spot),
    yaw = controls.prefs.yaw,
    pitch = -0.04,
    floor = spot.y,
    vx = 0,
    vz = 0
  // What the camera shows follows what was asked for, a moment later.
  let seenYaw = yaw,
    seenPitch = pitch,
    glideX = 0,
    glideY = 0,
    when = 0,
    steps = 0,
    beat = 0,
    span = 0.75
  const lean = new Spring(0, 60, 11),
    weight = new Spring(0, 55, 9),
    peekX = new Spring(0, 30, 9),
    peekY = new Spring(0, 30, 9),
    pointer = { x: 0, y: 0 },
    right = new T.Vector3(),
    roll = new T.Quaternion(),
    ahead = new T.Vector3(0, 0, 1),
    level = new T.Vector3(1, 0, 0)
  let last: string | null = null,
    progress = 1,
    far = false,
    fov = 0
  let held: number | undefined,
    moved = false,
    x = 0,
    y = 0
  const interactive = targets.filter((o) => o.userData.id)
  const locked = () => document.pointerLockElement === canvas
  function spin(dx: number, dy: number, rate: number) {
    const k = rate * controls.prefs.sensitivity
    yaw = wrap(yaw - dx * k)
    pitch = T.MathUtils.clamp(pitch - dy * k, -1.35, 1.35)
  }
  function cast(px: number, py: number) {
    ray.setFromCamera(mouse.set(px, py), camera)
    const hit = ray.intersectObjects(targets, false)[0]
    return hit && hit.distance < reach ? (hit.object.userData.id as string | undefined) : undefined
  }
  /** The object in the centre of the view, or the nearest visible one close to it. */
  function target() {
    const direct = cast(0, 0)
    if (direct) return direct
    let best: string | undefined,
      score = 0.93
    camera.getWorldDirection(dest)
    for (const o of interactive) {
      way.copy(o.position).sub(camera.position)
      const length = way.length()
      if (length > reach) continue
      const facing = way.divideScalar(length).dot(dest)
      if (facing <= score) continue
      ray.set(camera.position, way)
      if (ray.intersectObjects(targets, false)[0]?.object !== o) continue
      score = facing
      best = o.userData.id
    }
    return best
  }
  // The card takes one side of a wide screen, or the lower half of a tall one. The picture slides out of its way.
  const aside = new T.Vector2()
  function slide(viewing: boolean, ease: number) {
    const wide = camera.aspect > 1.05,
      w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1
    const x = viewing && wide ? 0.19 : 0,
      y = viewing && !wide ? 0.24 : 0
    if (!x && !y && aside.lengthSq() < 1e-6) {
      if (camera.view?.enabled) camera.clearViewOffset()
      return
    }
    aside.x += (x - aside.x) * ease
    aside.y += (y - aside.y) * ease
    camera.setViewOffset(w, h, aside.x * w, aside.y * h, w, h)
  }
  const api = {
    blocked: false,
    select: (_: string) => {},
    target,
    release() {
      if (locked()) document.exitPointerLock()
    },
    /** Pointer lock can be refused. Dragging still looks around in that case. */
    lock() {
      try {
        void Promise.resolve(canvas.requestPointerLock?.()).catch(() => {})
      } catch {
        /* Unsupported */
      }
    },
    home() {
      spot = safe()
      floor = spot.y
      yaw = seenYaw = 0
      pitch = seenPitch = -0.04
      glideX = glideY = 0
    },
    record() {
      controls.prefs.spot = { ...spot }
      controls.prefs.yaw = yaw
    },
    update(id: string | null, view: View | undefined, dt: number, still: boolean) {
      if (id !== last) {
        last = id
        progress = 0
        start.copy(camera.position)
        from.copy(camera.quaternion)
        fov = camera.fov
        vx = vz = 0
        held = undefined
        glideX = glideY = 0
      }
      beat += dt
      const walking = !view && progress === 1 && !api.blocked
      if (walking) {
        const k = controls.keys
        const axis = (a: string[], b: string[]) =>
          Number(a.some((c) => k.has(c))) - Number(b.some((c) => k.has(c)))
        yaw = wrap(yaw + axis(['ArrowLeft'], ['ArrowRight']) * dt * 1.9 * controls.prefs.sensitivity)
        let side = axis(['KeyD'], ['KeyA']) + controls.stick.x,
          onward = axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']) - controls.stick.y
        const speed = 2.5 / Math.max(1, Math.hypot(side, onward))
        side *= speed
        onward *= speed
        const sin = Math.sin(yaw),
          cos = Math.cos(yaw),
          ease = 1 - Math.exp(-dt * 11)
        vx += (side * cos - onward * sin - vx) * ease
        vz += (-side * sin - onward * cos - vz) * ease
        // The last creep of a stop is too slow to see, so it ends there.
        if (!side && !onward && Math.hypot(vx, vz) < 0.03) vx = vz = 0
        if (Math.hypot(vx, vz) > 0.01) spot = move(spot, vx * dt, vz * dt)
        // A flick keeps turning for a moment after the finger or mouse lets go.
        if (held === undefined && !still && !locked()) {
          yaw = wrap(yaw + glideX * dt)
          pitch = T.MathUtils.clamp(pitch + glideY * dt, -1.35, 1.35)
          glideX *= Math.exp(-dt * 5)
          glideY *= Math.exp(-dt * 7)
        }
      } else vx = vz = 0
      const follow = still ? 1 : 1 - Math.exp(-dt * 26)
      seenYaw = wrap(seenYaw + wrap(yaw - seenYaw) * follow)
      seenPitch += (pitch - seenPitch) * follow
      floor = still ? spot.y : floor + (spot.y - floor) * (1 - Math.exp(-dt * 16))

      if (view) {
        dest.copy(view.eye)
        look.position.copy(dest)
        // lookAt turns +Z towards the aim. Cameras face the other way.
        look.lookAt(view.aim)
        look.rotateY(Math.PI)
        goal.copy(look.quaternion)
      } else {
        dest.set(spot.x, floor + body.eye, spot.z)
        goal.setFromEuler(turn.set(seenPitch, seenYaw, 0))
      }
      if (progress === 0) {
        far = start.distanceTo(dest) > 4 || Math.abs(start.y - dest.y) > 1.6
        // Further away takes a little longer.
        span = T.MathUtils.clamp(0.66 + start.distanceTo(dest) * 0.12, 0.72, 1)
      }
      progress = still ? 1 : Math.min(1, progress + dt / span)
      const t = progress ** 3 * (progress * (progress * 6 - 15) + 10)
      // A long move would pass through floors and walls, so it becomes a short fade instead.
      const mix = far ? Number(progress >= 0.5) : t
      camera.position.lerpVectors(start, dest, mix)
      camera.quaternion.slerpQuaternions(from, goal, mix)
      if (!still) {
        right.set(1, 0, 0).applyQuaternion(camera.quaternion)
        // Somebody is holding this camera: it breathes, takes steps and leans into a turn.
        const pace = Math.min(1, Math.hypot(vx, vz) / 2.5),
          across = (vx * right.x + vz * right.z) / 2.5
        steps = (steps + pace * dt * 10.8) % (Math.PI * 4)
        // Each step drops onto the heel quickly and rises over the foot slowly, from one side to the other.
        const step = Math.sin(steps + 0.45 * Math.sin(steps))
        camera.position.y += pace * 0.02 * step + 0.0035 * Math.sin(beat * 1.3)
        camera.position.addScaledVector(right, pace * 0.014 * Math.sin(steps / 2))
        // Setting off tips the body forwards, and stopping takes a moment to settle.
        const going = (vx * right.z - vz * right.x) / 2.5
        weight.to(going, dt)
        const settle = going - weight.value
        camera.position.y -= Math.abs(settle) * 0.022
        lean.to(-across * 0.014 - wrap(yaw - seenYaw) * -0.05, dt)
        camera.quaternion.multiply(
          roll.setFromAxisAngle(ahead, lean.value + pace * 0.003 * Math.sin(steps / 2)),
        )
        camera.quaternion.multiply(
          roll.setFromAxisAngle(level, -settle * 0.018 + pace * 0.0022 * Math.sin(steps - 0.8)),
        )
        // Close up, moving the mouse moves the head, so near things slide past far ones.
        const near = view ? mix * Math.min(0.05, view.eye.distanceTo(view.aim) * 0.06) : 0
        peekX.to(view ? pointer.x : 0, dt)
        peekY.to(view ? pointer.y : 0, dt)
        if (view && near) {
          way.set(0, 1, 0).applyQuaternion(camera.quaternion)
          camera.position
            .addScaledVector(right, near * (peekX.value + 0.25 * Math.sin(beat * 0.6)))
            .addScaledVector(way, near * (0.7 * peekY.value + 0.18 * Math.sin(beat * 0.85)))
          look.position.copy(camera.position)
          look.lookAt(view.aim)
          look.rotateY(Math.PI)
          camera.quaternion.slerp(look.quaternion, mix * 0.6)
        }
      }
      const wide = camera.aspect < 0.88
      const next = T.MathUtils.lerp(fov || camera.fov, view ? (wide ? 66 : 45) : wide ? 78 : 66, mix)
      if (camera.fov !== next) {
        camera.fov = next
        camera.updateProjectionMatrix()
      }
      slide(!!view, still ? 1 : 1 - Math.exp(-dt * 7))
      camera.updateMatrixWorld()
      return { arrived: progress === 1, veil: far && progress < 1 ? 1 - Math.abs(2 * progress - 1) : 0 }
    },
    dispose() {
      api.release()
      document.removeEventListener('pointerlockchange', cancel)
      window.removeEventListener('pointermove', hover)
      for (const [type, fn] of events) canvas.removeEventListener(type, fn as EventListener)
    },
  }
  const ready = () => !api.blocked && progress === 1
  function press(e: PointerEvent) {
    if (!ready() || held !== undefined || e.button !== 0) return
    if (!locked()) canvas.setPointerCapture(e.pointerId)
    held = e.pointerId
    moved = false
    glideX = glideY = 0
    when = e.timeStamp
    x = e.clientX
    y = e.clientY
  }
  function drag(e: PointerEvent) {
    if (!ready()) return
    if (locked()) return spin(e.movementX, e.movementY, 0.0021)
    if (held !== e.pointerId) return
    if (!moved && Math.hypot(e.clientX - x, e.clientY - y) < 7) return
    moved = true
    const k = (0.0042 * controls.prefs.sensitivity * 1000) / Math.max(4, e.timeStamp - when)
    glideX = glideX * 0.4 + T.MathUtils.clamp((e.clientX - x) * k, -4, 4) * 0.6
    glideY = glideY * 0.4 + T.MathUtils.clamp((e.clientY - y) * k, -3, 3) * 0.6
    when = e.timeStamp
    spin(x - e.clientX, y - e.clientY, 0.0042)
    x = e.clientX
    y = e.clientY
  }
  function lift(e: PointerEvent) {
    if (held !== e.pointerId) return
    held = undefined
    // Held still before letting go means stay here.
    if (e.timeStamp - when > 70) glideX = glideY = 0
    if (moved || !ready()) return
    const r = canvas.getBoundingClientRect()
    const id = locked()
      ? target()
      : cast(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    if (id) api.select(id)
    else if (e.pointerType === 'mouse' && !locked()) api.lock()
  }
  const cancel = () => {
    held = undefined
    glideX = glideY = 0
  }
  const hover = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || locked()) return
    pointer.x = (e.clientX / innerWidth) * 2 - 1
    pointer.y = 1 - (e.clientY / innerHeight) * 2
  }
  window.addEventListener('pointermove', hover)
  document.addEventListener('pointerlockchange', cancel)
  const events = [
    ['pointerdown', press],
    ['pointermove', drag],
    ['pointerup', lift],
    ['pointercancel', cancel],
  ] as const
  for (const [type, fn] of events) canvas.addEventListener(type, fn as EventListener)
  return api
}
