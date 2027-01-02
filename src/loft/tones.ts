import type { CSSProperties } from 'react'

/** The night palette from the vision document. Everything coloured in the loft's interface starts here. */
export const base = {
  midnight: '#18243c',
  moonlight: '#8299b8',
  amber: '#d99a52',
  walnut: '#594034',
  sage: '#8b9680',
  paper: '#fbf3e4',
  ink: '#10172a',
} as const

/** What a thing is about decides its colour, on its card and in the room alike. Each accent is its palette colour,
    raised until it can be read on dark glass. `deep` is the side of a key and the shadow of a light. */
export const tones = {
  /** The person: light, memories, time. */
  story: { accent: '#f4b86d', deep: '#a8672c' },
  /** Projects, study and tools. */
  work: { accent: '#a9c4ec', deep: '#56709a' },
  /** Things that are only there to be enjoyed. */
  play: { accent: '#b9cfa4', deep: '#6c8158' },
  /** The cyberdeck's own amber tube. */
  signal: { accent: '#ffa63d', deep: '#a85e12' },
} as const
export type Tone = keyof typeof tones

const work = ['monitor', 'id-card', 'shelf-panel', 'phone']
const play = ['cat', 'coffee', 'lucky', 'ball', 'cars']
export const toneOf = (id?: string | null): Tone =>
  id === 'deck'
    ? 'signal'
    : work.includes(id ?? '')
      ? 'work'
      : play.includes(id ?? '')
        ? 'play'
        : 'story'

/** The palette as style variables. loft.css mixes every surface, line and shadow from these. */
export const palette = (tone: Tone) =>
  ({
    '--midnight': base.midnight,
    '--moonlight': base.moonlight,
    '--paper': base.paper,
    '--ink': base.ink,
    '--accent': tones[tone].accent,
    '--accent-deep': tones[tone].deep,
  }) as CSSProperties
