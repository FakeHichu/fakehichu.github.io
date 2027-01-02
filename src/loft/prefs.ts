import { eggs } from './eggs'
import { spawn } from './layout'
import { safe, type Spot } from './walk'

// Kept apart from the shared story record so the original room can still read and write its own.
const key = '0217-loft-v1'
/** Small discoveries. None of them hides portfolio content. */
export const secrets = {
  pet: 'Made friends with Thingy',
  brew: 'Brewed a coffee at 02:17',
  wave: 'Waved back at the lucky cat',
  whisper: 'Asked the cyberdeck about the cat',
  ...eggs,
} as const
export type Secret = keyof typeof secrets
export type Prefs = { sensitivity: number; spot: Spot; yaw: number; found: Secret[] }
export function loadPrefs(): Prefs {
  let data: Partial<Prefs> | null = null
  try {
    data = JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    /* Unreadable or blocked storage starts fresh. */
  }
  const n = data?.sensitivity
  const spot = safe(data?.spot)
  const kept = spot.x === data?.spot?.x && spot.z === data?.spot?.z
  return {
    sensitivity: typeof n === 'number' && n >= 0.3 && n <= 2.5 ? n : 1,
    spot,
    found: (Object.keys(secrets) as Secret[]).filter(
      (id) => Array.isArray(data?.found) && data.found.includes(id),
    ),
    yaw: kept && Number.isFinite(data?.yaw) ? data!.yaw! : spawn.yaw,
  }
}
export function savePrefs(prefs: Prefs) {
  try {
    localStorage.setItem(key, JSON.stringify(prefs))
  } catch {
    /* Private browsing can block storage. */
  }
}
