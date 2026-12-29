import * as T from 'three'
import { opening } from '../room/layouts'
import { layout } from '../room/objects'

export function navigation(
  canvas: HTMLCanvasElement,
  room: T.Group,
  camera: T.PerspectiveCamera,
  activeLayout = layout,
) {
  const ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    target = new T.Vector3()
  const start = new T.Vector3(),
    rotation = new T.Quaternion(),
    goal = new T.Quaternion(),
    dest = new T.Vector3()
  const look = new T.Object3D()
  let down = false,
    moved = false,
    x = 0,
    y = 0,
    yaw = 0,
    pitch = 0,
    savedX = 0,
    savedY = 0
  let last: string | null | undefined,
    progress = 1,
    fov = 46
  function pick(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    mouse.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(mouse, camera)
    const hit = ray.intersectObject(room, true).find((h) => h.object.visible)
    let obj: T.Object3D | null = hit?.object ?? null
    while (obj && !obj.userData.id) obj = obj.parent
    return obj?.userData.id as string | undefined
  }
  const input = {
    blocked: false,
    select: (_: string) => {},
    hover: (_?: string) => {},
    press(e: PointerEvent) {
      if (!e.isPrimary || input.blocked || progress < 1 || e.button !== 0) return
      canvas.setPointerCapture(e.pointerId)
      down = true
      moved = false
      x = e.clientX
      y = e.clientY
      savedX = yaw
      savedY = pitch
    },
    move(e: PointerEvent) {
      if (!e.isPrimary || input.blocked || progress < 1) return
      if (down) {
        const dx = e.clientX - x,
          dy = e.clientY - y
        if (Math.hypot(dx, dy) > 7) moved = true
        if (moved) {
          yaw = T.MathUtils.clamp(savedX + dx * 0.003, -0.92, 0.92)
          pitch = T.MathUtils.clamp(savedY + dy * 0.003, -0.47, 0.48)
          canvas.style.cursor = 'grabbing'
          input.hover()
        }
      } else if (e.pointerType === 'mouse') {
        const id = pick(e)
        canvas.style.cursor = id ? 'pointer' : 'grab'
        input.hover(id)
      }
    },
    release(e: PointerEvent) {
      if (!down || !e.isPrimary) return
      down = false
      input.clear()
      if (input.blocked || moved || Math.hypot(e.clientX - x, e.clientY - y) > 7) return
      const id = pick(e)
      if (id) {
        input.select(id)
      }
    },
    clear() {
      input.hover()
      canvas.style.cursor = 'grab'
    },
    cancel() {
      down = false
      input.clear()
    },
    update(
      id: string | null,
      view: { eye: T.Vector3; aim: T.Vector3; fov?: number } | undefined,
      dt: number,
      still: boolean,
    ) {
      const o = opening[activeLayout],
        aspect = camera.aspect,
        portrait = aspect < 0.88
      if (id !== last) {
        if (last === undefined) progress = 1
        else progress = 0
        start.copy(camera.position)
        rotation.copy(camera.quaternion)
        fov = camera.fov
        last = id
        input.cancel()
      }
      if (view) {
        dest.copy(view.eye)
        target.copy(view.aim)
      } else {
        dest.set(...(portrait ? o.portrait : o.wide))
        target.set(...(portrait ? o.mobileAim : o.aim))
      }
      look.position.copy(dest)
      look.lookAt(target)
      look.rotateY(Math.PI)
      if (!view) {
        look.rotateY(yaw)
        look.rotateX(pitch)
      }
      goal.copy(look.quaternion)
      progress = still ? 1 : Math.min(1, progress + dt / 0.68)
      const t = progress * progress * (3 - 2 * progress)
      camera.position.lerpVectors(start, dest, t)
      camera.position.y += 0.175 * Math.sin(Math.PI * t)
      camera.quaternion.slerpQuaternions(rotation, goal, t)
      const next = view
        ? portrait
          ? 68
          : (view.fov ?? 43)
        : portrait
          ? Math.min(82, 45 / aspect)
          : Math.max(38, Math.min(59, 71 / aspect))
      const value = T.MathUtils.lerp(fov, next, t)
      if (camera.fov !== value) {
        camera.fov = value
        camera.updateProjectionMatrix()
      }
      camera.updateMatrixWorld()
      return progress === 1
    },
  }
  canvas.addEventListener('pointerdown', input.press)
  canvas.addEventListener('pointermove', input.move)
  canvas.addEventListener('pointerup', input.release)
  canvas.addEventListener('pointerleave', input.clear)
  canvas.addEventListener('pointercancel', input.cancel)
  return {
    input,
    dispose() {
      canvas.removeEventListener('pointerdown', input.press)
      canvas.removeEventListener('pointermove', input.move)
      canvas.removeEventListener('pointerup', input.release)
      canvas.removeEventListener('pointerleave', input.clear)
      canvas.removeEventListener('pointercancel', input.cancel)
    },
  }
}
