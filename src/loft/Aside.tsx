import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type FormEvent,
} from 'react'
import { education, honours, identity, projects, skills } from '../content/portfolio'
import { Modal } from '../ui/Pages'
import { bounce, brew, sip, sips } from './brew'
import { spells, type Egg } from './eggs'
import type { Car, Live } from './hands'
import { extras, type Extra } from './layout'
import type { Secret } from './prefs'

interface Props {
  id: Extra
  arrived: boolean
  discover: (id: Secret) => void
  live: Live
  change: (part: Partial<Live>) => void
  act: () => void
  play: (move: 'sip' | 'dribble' | 'whirl') => void
  /** Counts clicks on the cup itself. */
  grabs: number
  egg: (id: Egg) => void
  back: () => void
}
const commands: Record<string, () => string[]> = {
  help: () => [
    'whoami',
    'projects',
    'skills',
    'study',
    'time',
    'clear',
    '…and a few that aren’t listed',
  ],
  whoami: () => [`${identity.name}. ${identity.field}.`, identity.location],
  projects: () => projects.map((p) => `${p.name}: ${p.category}`),
  skills: () => skills.map(([name, list]) => `${name}: ${list}`),
  study: () => education.slice(0, 1).map((e) => `${e.school}, ${e.date}`),
  time: () => ['02:17 AM. It is always 02:17 AM.'],
  thingy: () => [' /\\_/\\', '( o.o )  Thingy. Admin of this loft.', ' > ^ <'],
}
/** The cyberdeck runs on the same content as the portfolio pages, so it can never disagree with them. */
function Terminal({ discover, change, egg }: Pick<Props, 'discover' | 'change' | 'egg'>) {
  const [lines, setLines] = useState(['0217 cyberdeck. Type help, or press a key below.'])
  const screen = useRef<HTMLPreElement>(null)
  useEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight
  }, [lines])
  const run = (text: string) => {
    const name = text.trim().toLowerCase()
    if (!name) return
    // The little screen on the model repeats what was typed.
    change({ echo: '> ' + name })
    if (name === 'clear') return setLines([])
    if (name === 'thingy') discover('whisper')
    const spell = Object.hasOwn(spells, name) ? spells[name] : undefined
    if (spell) egg(spell[0])
    const answer = spell
      ? spell[1]
      : Object.hasOwn(commands, name)
        ? commands[name]()
        : [`${name.slice(0, 40)}: not found. Try help.`]
    setLines((l) => [...l, '> ' + name.slice(0, 40), ...answer].slice(-60))
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    run(String(new FormData(form).get('command') ?? ''))
    form.reset()
  }
  return (
    <div className="deck">
      <pre ref={screen} role="log" aria-label="Cyberdeck output" tabIndex={0}>
        {lines.join('\n')}
      </pre>
      <form onSubmit={submit}>
        <span aria-hidden="true">&gt;</span>
        <input
          name="command"
          aria-label="Command"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={40}
        />
      </form>
      <div className="keys-row">
        {['help', 'whoami', 'projects', 'skills'].map((name) => (
          <button key={name} onClick={() => run(name)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
/** Thingy's opinion of the visitor, one stroke at a time. */
function Petting({ discover, act }: Pick<Props, 'discover' | 'act'>) {
  const [strokes, setStrokes] = useState(0)
  const said = [
    'Pays no rent. Has the window seat.',
    'Thingy purrs. This is not a contract.',
    'Thingy purrs louder. Left ear, noted.',
    'Thingy purrs like an old fridge. You are furniture now.',
  ]
  const mood = Math.min(strokes, 3)
  return (
    <>
      <h2>Thingy</h2>
      <p role="status">{said[mood]}</p>
      <div
        className="meter"
        role="meter"
        aria-label="Trust"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={mood}
      >
        {[1, 2, 3].map((n) => (
          <i key={n} data-on={n <= mood} />
        ))}
      </div>
      <button
        onClick={() => {
          act()
          setStrokes((n) => n + 1)
          discover('pet')
        }}
      >
        {strokes ? 'Again' : 'Pet Thingy'}
      </button>
    </>
  )
}
const stages = ['Grind', 'Pour', 'Enjoy']
const taste = ['All gone. See you at sunrise.', 'One sip left.', 'Stronger than it looks.']
function Coffee({ discover, act, play, grabs, live, change }: Props) {
  // A cup that was made earlier is still there.
  const [stage, setStage] = useState(live.sips ? 2 : -1)
  const [drinking, setDrinking] = useState(false)
  const timers = useRef<number[]>([])
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      change({ cup: false })
    },
    [change],
  )
  const busy = stage === 0 || stage === 1 || drinking
  const start = () => {
    act()
    setStage(0)
    change({ sips: 0 })
    timers.current = [
      window.setTimeout(() => setStage(1), brew.grind * 1000),
      window.setTimeout(() => {
        setStage(2)
        change({ sips })
        discover('brew')
      }, brew.pour * 1000),
    ]
  }
  const gulp = () => {
    play('sip')
    setDrinking(true)
    timers.current = [
      window.setTimeout(() => change({ sips: live.sips - 1 }), sip.hold * 1000),
      window.setTimeout(() => setDrinking(false), sip.end * 1000),
    ]
  }
  const putBack = () => {
    change({ cup: false })
    if (!live.sips) setStage(-1)
  }
  const [name, next] =
    stage === 0 || stage === 1
      ? ['Brewing…', undefined]
      : stage < 0
        ? ['Brew a coffee', start]
        : !live.cup
          ? ['Take the cup', () => change({ cup: true })]
          : drinking
            ? ['Sipping…', undefined]
            : live.sips
              ? ['Take a sip', gulp]
              : ['Put it back', putBack]
  // Clicking the cup does whatever comes next with it.
  const latest = useRef(next)
  useEffect(() => {
    latest.current = stage === 2 ? next : undefined
  })
  const seen = useRef(grabs)
  useEffect(() => {
    if (seen.current === grabs) return
    seen.current = grabs
    latest.current?.()
  }, [grabs])
  return (
    <>
      <h2>Coffee, at this hour</h2>
      <p role="status">
        {live.cup
          ? live.sips === sips
            ? 'Hot. The handle is there for a reason.'
            : taste[live.sips]
          : [
              'Sleep was an option until now.',
              'Grinding the beans. Sorry, neighbours.',
              'Pouring.',
              live.sips === sips ? 'Fresh coffee. It won’t walk to you.' : 'Still warm. You left some.',
            ][stage + 1]}
      </p>
      {live.cup ? (
        <div className="meter" role="img" aria-label={`${live.sips} of ${sips} sips left`}>
          {Array.from({ length: sips }, (_, i) => (
            <i key={i} data-on={i < live.sips} />
          ))}
        </div>
      ) : (
        <ol className="stages">
          {stages.map((name, i) => (
            <li
              key={name}
              data-on={stage > i || stage === 2}
              data-now={stage === i && busy}
              style={{ '--time': `${i ? brew.pour - brew.grind : brew.grind}s` } as CSSProperties}
            >
              {name}
            </li>
          ))}
        </ol>
      )}
      <button aria-disabled={busy} onClick={() => next?.()}>
        {name}
      </button>
      {live.cup && !!live.sips && !drinking && <button onClick={putBack}>Put it down</button>}
      {stage === 2 && !live.cup && <p className="hint">Or click the cup itself</p>}
    </>
  )
}
const luck = [
  'Waving since it was unpacked. Nobody has waved back.',
  'It waves faster. Nobody knows what that does.',
  'The bug is one line above where you are looking.',
  'You already fixed it. You forgot to save.',
  'A cat will sit on your keyboard. Keep what it types.',
  'Do not push to main today.',
]
function Lucky({ discover, act }: Pick<Props, 'discover' | 'act'>) {
  const [waves, setWaves] = useState(0)
  const turn = waves < 2 ? waves : 1 + ((waves - 1) % (luck.length - 1))
  return (
    <>
      <h2>{turn > 1 ? 'Your fortune' : 'Lucky cat'}</h2>
      <p role="status">{luck[turn]}</p>
      <button
        onClick={() => {
          act()
          setWaves((n) => n + 1)
          discover('wave')
        }}
      >
        {waves ? 'Wave again' : 'Wave back'}
      </button>
    </>
  )
}
const moves = {
  dribble: 'The neighbours downstairs are awake now.',
  whirl: 'Round and round. Still got it.',
}
function Ball({ play }: Pick<Props, 'play'>) {
  const [last, setLast] = useState<keyof typeof moves>()
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setBusy(false), bounce.time * bounce.count * 1000)
    return () => clearTimeout(timer)
  }, [busy])
  const go = (move: keyof typeof moves) => {
    if (busy) return
    play(move)
    setLast(move)
    setBusy(move === 'dribble')
  }
  return (
    <>
      <h2>Basketball</h2>
      <p role="status">{last ? moves[last] : `${honours[0][2]} at school. The ball moved in too.`}</p>
      <button aria-disabled={busy} onClick={() => go('dribble')}>
        Dribble
      </button>
      <button aria-disabled={busy} onClick={() => go('whirl')}>
        Spin it
      </button>
    </>
  )
}
const garage: [Car, string, string, string][] = [
  ['supra', 'Toyota Supra', 'White', '#f2efe8'],
  ['hilux', 'Toyota Hilux', 'Black', '#22242a'],
  ['crown', 'Toyota Crown', 'Navy', '#274078'],
  ['w124', 'Mercedes-Benz W124', 'Black', '#1e2026'],
]
function Garage({ live, change }: Pick<Props, 'live' | 'change'>) {
  const chosen = garage.find(([id]) => id === live.car)
  return (
    <>
      <h2>{chosen ? chosen[1] : 'Four cars, no parking'}</h2>
      <p role="status">
        {chosen
          ? `${chosen[2]}. Drag it to see it from every side.`
          : 'White Supra, black Hilux, navy Crown, black W124. At this size the insurance is cheap.'}
      </p>
      <div className="garage" role="group" aria-label="Cars">
        {garage.map(([id, name, colour, paint]) => (
          <button
            key={id}
            aria-pressed={live.car === id}
            onClick={() => change({ car: live.car === id ? undefined : id })}
          >
            <i style={{ background: paint }} aria-hidden="true" />
            <span>
              {name}
              <small>{colour}</small>
            </span>
          </button>
        ))}
      </div>
    </>
  )
}
const bodies: Record<Extra, ComponentType<Props>> = {
  cat: Petting,
  coffee: Coffee,
  lucky: Lucky,
  ball: Ball,
  cars: Garage,
  deck: Terminal,
}
export function Aside(props: Props) {
  const { id, arrived, back } = props
  const label = extras.find((e) => e.id === id)!.label
  const Body = bodies[id]
  return (
    <Modal title={label} kind="inspect" close={back}>
      {arrived && (
        <section className="page aside">
          <small>{label}</small>
          <Body {...props} />
          {(id === 'deck' || id === 'lucky' || id === 'ball') && (
            <p className="hint">Drag it to turn it around</p>
          )}
          <button className="primary" onClick={back}>
            Back to room
          </button>
        </section>
      )}
    </Modal>
  )
}
