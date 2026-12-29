import { chapters, type Binding, type Chapter } from '../room/objects'

export type Saved = { seen: Chapter[]; full: boolean; light: boolean; still: boolean }
export type State = Saved & {
  mode: 'entry' | 'story' | 'free'
  focus: Binding | null
  lamp: boolean
  drawer: boolean
  ending: boolean
}
export type Event =
  | { type: 'arrive'; id: string }
  | { type: 'start'; mode: 'story' | 'free' }
  | { type: 'visit'; item: Binding }
  | { type: 'back' | 'replay' | 'reset' | 'end' | 'home' }
  | { type: 'pref'; key: 'light' | 'still' }
const key = '0217-room-v1'
export function load(): Saved {
  const empty = { seen: [], light: false, full: false, still: false }
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!Array.isArray(data?.seen)) return empty
    return {
      seen: chapters.filter((id) => data.seen.includes(id)),
      full: data.full === true,
      light: data.light === true,
      still: data.still === true,
    }
  } catch {
    return empty
  }
}
export function save({ seen, light, full, still }: Saved) {
  try {
    localStorage.setItem(key, JSON.stringify({ seen, light, full, still }))
  } catch {
    /* Private browsing can block storage. */
  }
}
export function initial(saved: Saved = load()): State {
  return { ...saved, mode: 'entry', focus: null, lamp: true, drawer: false, ending: false }
}
export const missing = ({ seen }: Saved) => chapters.find((id) => !seen.includes(id))
function mark(seen: Chapter[], id?: Chapter) {
  return id && !seen.includes(id) ? [...seen, id] : seen
}
const operate: Record<Binding['action'], (s: State) => Partial<State>> = {
  toggleLight: (s) => ({ lamp: s.focus ? !s.lamp : true }),
  detail: () => ({}),
  read: () => ({}),
  browse: () => ({}),
  look: () => ({}),
  pull: (s) => ({ drawer: !s.drawer }),
  time: (s) => ({ full: !s.full }),
}
export function reduce(s: State, e: Event): State {
  switch (e.type) {
    case 'pref':
      return { ...s, [e.key]: !s[e.key] }
    case 'reset':
      return initial({ seen: [], full: false, light: false, still: false })
    case 'replay':
      return { ...initial({ ...s, seen: [] }), mode: 'story', lamp: false }
    case 'home':
      return { ...s, mode: 'entry', focus: null, ending: false, lamp: true }
    case 'start': {
      const story = e.mode === 'story'
      const seen = story && s.mode === 'free' && s.lamp ? mark(s.seen, 'firstLight') : s.seen
      return {
        ...s,
        seen,
        mode: e.mode,
        focus: null,
        ending: story && seen.length === chapters.length,
        lamp: !story || seen.includes('firstLight'),
      }
    }
    case 'visit': {
      if (s.focus && s.focus.id !== e.item.id) return s
      return {
        ...s,
        ...operate[e.item.action](s),
        mode: s.mode === 'entry' ? 'free' : s.mode,
        focus: e.item,
      }
    }
    case 'arrive':
      return s.focus?.id === e.id ? { ...s, seen: mark(s.seen, s.focus.discovery) } : s
    case 'back':
      return { ...s, focus: null, ending: s.mode === 'story' && !missing(s) }
    case 'end':
      return missing(s) ? s : { ...s, focus: null, ending: true }
  }
}
