import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from 'react'
import { initial, missing, reduce, save } from '../experience/story'
import { items } from '../room/objects'
import { portfolio as copy } from '../content/portfolio'
import { Icon, Inspection, Modal } from '../ui/Pages'
import type { Controls } from './explorer'
import { isEgg, type Egg } from './eggs'
import { calm, held, type Live } from './hands'
import { Command } from 'cmdk'
import { Toaster, toast } from 'sonner'
import { Aside } from './Aside'
import { extras, placements, zones, type Extra } from './layout'
import { loadPrefs, savePrefs, secrets, type Secret } from './prefs'
import Scene, { type Explorer } from './Scene'
import { Stick } from './Stick'
import { palette, toneOf } from './tones'
import { webgl } from './webgl'

const media = matchMedia('(prefers-reduced-motion: reduce)')
const walkKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
const find = (id?: string) => items.find((b) => b.id === id)
const special = (id?: string) => extras.find((b) => b.id === id)
interface Props {
  story: boolean
  /** Coming from the intro, the room appears out of the light in the doorway. */
  arriving: boolean
  fail: () => void
}
export default function Loft({ story: tour, arriving, fail }: Props) {
  const [s, send] = useReducer(reduce, undefined, () =>
    reduce(initial(), { type: 'start', mode: tour ? 'story' : 'free' }),
  )
  const controls = useMemo<Controls>(
    () => ({ keys: new Set(), stick: { x: 0, y: 0 }, prefs: loadPrefs() }),
    [],
  )
  const [speed, setSpeed] = useState(controls.prefs.sensitivity)
  const [supported] = useState(webgl)
  const [ok, setOk] = useState(false)
  const [panel, setPanel] = useState<'Menu' | 'Explore objects' | null>(null)
  const [target, setTarget] = useState<string>()
  const [arrived, setArrived] = useState<string>()
  const [extra, setExtra] = useState<Extra>()
  const [deed, setDeed] = useState<{ id: Extra | Egg | 'sip' | 'dribble' | 'whirl' }>()
  const [grabs, setGrabs] = useState(0)
  const grab = useCallback(() => setGrabs((n) => n + 1), [])
  const [live, setLive] = useState<Live>(calm)
  const change = useCallback((part: Partial<Live>) => setLive((l) => ({ ...l, ...part })), [])
  const [found, setFound] = useState(controls.prefs.found)
  const [motion, setMotion] = useState(media.matches)
  const [hidden, hide] = useState(document.hidden)
  const api = useRef<Explorer | null>(null),
    veil = useRef<HTMLDivElement>(null),
    search = useRef<HTMLInputElement>(null),
    relock = useRef(false)
  const still = s.still || motion,
    story = s.mode === 'story',
    blocked = !!panel || !!s.focus || !!extra || s.ending
  const next = items.find((b) => b.discovery && b.discovery === missing(s))
  const aimed = find(target) ?? special(target)

  useEffect(() => {
    // Browser back and forward can change the mode while something is open.
    setExtra(undefined)
    setArrived(undefined)
    setPanel(null)
    relock.current = false
    send({ type: 'start', mode: tour ? 'story' : 'free' })
  }, [tour])
  useEffect(() => save(s), [s])
  useEffect(() => {
    if (!supported) fail()
  }, [supported, fail])
  useEffect(() => {
    const store = () => {
      api.current?.record()
      savePrefs(controls.prefs)
    }
    const visibility = () => {
      hide(document.hidden)
      controls.keys.clear()
      store()
    }
    const reduced = () => setMotion(media.matches)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', store)
    media.addEventListener('change', reduced)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', store)
      media.removeEventListener('change', reduced)
      // The canvas tears itself down later, so record the position here.
      store()
    }
  }, [controls])
  const visit = useCallback(
    (id: string) => {
      const item = find(id),
        other = special(id)
      if (!item && !other) return
      relock.current = !!document.pointerLockElement
      api.current?.release()
      setPanel(null)
      setTarget(undefined)
      setArrived(undefined)
      if (item) send({ type: 'visit', item })
      else {
        setDeed(undefined)
        change({ car: undefined })
        setExtra(other!.id)
      }
    },
    [change],
  )
  const discover = useCallback(
    (id: Secret) => {
      if (controls.prefs.found.includes(id)) return
      controls.prefs.found = [...controls.prefs.found, id]
      setFound(controls.prefs.found)
      savePrefs(controls.prefs)
      toast(secrets[id], {
        description: `Little discovery ${controls.prefs.found.length} of ${Object.keys(secrets).length}`,
      })
    },
    [controls],
  )
  const egg = useCallback(
    (id: Egg) => {
      setDeed({ id })
      discover(id)
    },
    [discover],
  )
  // Anyone who stops at the window for a moment gets to see who else is up.
  const gazing = s.focus?.id === 'window' && arrived === 'window'
  useEffect(() => {
    if (!gazing) return
    const timer = setTimeout(() => egg('ufo'), 1600)
    return () => clearTimeout(timer)
  }, [gazing, egg])
  const digit = useRef('')
  const leave = () => {
    setExtra(undefined)
    setArrived(undefined)
    if (relock.current) api.current?.lock()
  }
  const open = (name: 'Menu' | 'Explore objects') => {
    api.current?.release()
    setPanel(name)
  }
  const back = () => {
    send({ type: 'back' })
    setArrived(undefined)
    // The ending dialog needs the mouse.
    if (relock.current && !(story && !next)) api.current?.lock()
  }
  useEffect(() => {
    const clear = () => controls.keys.clear()
    clear()
    if (blocked) return
    function down(e: KeyboardEvent) {
      if (e.code === 'KeyK' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        return open('Explore objects')
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (walkKeys.includes(e.code)) {
        controls.keys.add(e.code)
        e.preventDefault()
      } else if (e.code === 'KeyE' && !e.repeat) {
        const id = api.current?.target()
        if (isEgg(id)) egg(id)
        else if (id) visit(id)
      } else if (e.key === '6' || e.key === '7') {
        if (e.key === '7' && digit.current === '6') egg('six')
        digit.current = e.key
      } else if (e.key === 'Escape') {
        // Otherwise the same key press would also cancel the dialog it opens.
        e.preventDefault()
        open('Menu')
      }
    }
    // macOS drops the keyup of anything released while Command is held.
    const up = (e: KeyboardEvent) => (e.key === 'Meta' ? clear() : controls.keys.delete(e.code))
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [blocked, controls, visit, egg])
  useEffect(() => {
    // After the dialog has opened, which moves focus itself. Phones are left alone, or the keyboard would hide the list.
    if (panel === 'Explore objects' && matchMedia('(pointer: fine)').matches) search.current?.focus()
  }, [panel])
  // Cards lean towards the mouse. Only two numbers are set here and the styles do the rest.
  const stage = useRef<HTMLElement>(null)
  useEffect(() => {
    if (still || !matchMedia('(pointer: fine)').matches) return
    const main = stage.current
    const lean = (e: PointerEvent) => {
      if (!document.querySelector('.loft dialog')) return
      main?.style.setProperty('--tx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
      main?.style.setProperty('--ty', ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
    }
    window.addEventListener('pointermove', lean)
    return () => {
      window.removeEventListener('pointermove', lean)
      main?.style.removeProperty('--tx')
      main?.style.removeProperty('--ty')
    }
  }, [still, supported])
  const ready = useCallback(() => setOk(true), [])
  if (!supported) return null
  return (
    <main
      ref={stage}
      style={palette(toneOf(extra ?? s.focus?.id ?? (blocked ? undefined : target)))}
      data-still={still}
      data-light={s.light}
      data-arriving={arriving}
      className="loft"
    >
      <div className="scene" aria-hidden="true">
        <Scene
          state={{ ...s, still }}
          controls={controls}
          api={api}
          veil={veil}
          paused={hidden || !!panel}
          blocked={blocked}
          extra={extra}
          deed={deed}
          grab={grab}
          live={live}
          ready={ready}
          fail={fail}
          select={(id) => (isEgg(id) ? egg(id) : visit(id))}
          aim={setTarget}
          arrive={(id) => {
            setArrived(id)
            send({ type: 'arrive', id })
          }}
        />
      </div>
      <div className="veil" ref={veil} />
      {arriving && <div className="flood" data-gone={ok} />}
      {!ok && (
        <section className="load loft-load" role="status">
          <p>Finding the keys…</p>
          <a href="#portfolio/about">Professional portfolio</a>
        </section>
      )}
      {!blocked && <i className="reticle" aria-hidden="true" />}
      <header>
        <a className="pill" href="#">
          <Icon name="back" />
          Title
        </a>
        <nav>
          <a className="pill" href="#portfolio/about">
            Portfolio
          </a>
          <button aria-label="Menu" onClick={() => open('Menu')}>
            <Icon name="options" />
          </button>
        </nav>
      </header>
      <div className="aimed" aria-live="polite">
        {isEgg(target) && !blocked && (
          <button onClick={() => egg(target)}>
            Call a meeting <kbd>E</kbd>
          </button>
        )}
        {aimed && !blocked && (
          <button onClick={() => visit(aimed.id)}>
            {aimed.id === 'cat' ? 'Say hi to' : 'Inspect'} {aimed.label} <kbd>E</kbd>
          </button>
        )}
      </div>
      <footer>
        <div className="modes">
          {story ? (
            <>
              <span className="progress" role="status">
                Story · {s.seen.length} / 4
              </span>
              {next && (
                <button className="primary" disabled={!ok} onClick={() => visit(next.id)}>
                  Next: {next.label}
                </button>
              )}
              <a className="pill" href="#loft">
                Exit story
              </a>
            </>
          ) : (
            <a className="pill" href="#loft/story">
              <Icon name="book" />
              Story mode
            </a>
          )}
        </div>
        <div className="controls">
          <span className="keys">Click to look · WASD to walk · Esc for menu</span>
          <button className="explore" onClick={() => open('Explore objects')}>
            <Icon name="grid" />
            Explore objects
          </button>
        </div>
      </footer>
      {!blocked && <Stick value={controls.stick} />}
      {s.focus && (
        <Inspection
          state={s}
          back={back}
          arrived={arrived === s.focus.id}
          done={!next}
          operate={() => send({ type: 'visit', item: s.focus! })}
        >
          {s.focus.id === 'lamp' && (
            <label className="dimmer">
              <span>Brightness</span>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                disabled={!s.lamp}
                value={live.dim}
                style={{ '--at': `${((live.dim - 0.1) / 0.9) * 100}%` } as CSSProperties}
                onChange={(e) => change({ dim: e.target.valueAsNumber })}
              />
            </label>
          )}
          {held(s.focus.id) && <p className="hint">Drag it to turn it around</p>}
        </Inspection>
      )}
      {extra && (
        <Aside
          id={extra}
          arrived={arrived === extra}
          discover={discover}
          live={live}
          change={change}
          egg={egg}
          act={() => setDeed({ id: extra })}
          play={(id) => setDeed({ id })}
          grabs={grabs}
          back={leave}
        />
      )}
      <Toaster theme="dark" position="top-center" mobileOffset={{ top: 80 }} visibleToasts={2} />
      {s.ending && !panel && (
        <Modal title="Story complete" kind="ending" close={() => (location.hash = '#loft')}>
          <small>{copy.time} AM · Story complete</small>
          <h2>{copy.horizon}</h2>
          <a className="pill primary" href="#loft">
            Keep exploring
          </a>
          <button onClick={() => send({ type: 'replay' })}>Replay</button>
          <a href="#portfolio/contact">Contact ↗</a>
        </Modal>
      )}
      {panel === 'Explore objects' && (
        <Modal title={panel} kind="menu" close={() => setPanel(null)}>
          <h2>{panel}</h2>
          <Command label="Find an object" loop>
            <Command.Input placeholder="Search the loft" ref={search} />
            <Command.List>
              <Command.Empty>Nothing here by that name.</Command.Empty>
              <Command.Group heading="Portfolio">
                {items.map((b) => {
                  const zone = zones[placements.find((p) => p.id === b.id)!.zone].label
                  return (
                    <Command.Item
                      key={b.id}
                      value={b.label}
                      keywords={[zone, b.heading ?? '']}
                      aria-label={b.label}
                      onSelect={() => visit(b.id)}
                    >
                      {b.label}
                      <small>{zone}</small>
                    </Command.Item>
                  )
                })}
              </Command.Group>
              <Command.Group heading="Just for fun">
                {extras.map((b) => (
                  <Command.Item
                    key={b.id}
                    value={b.label}
                    keywords={[zones[b.zone].label, b.id]}
                    aria-label={b.label}
                    onSelect={() => visit(b.id)}
                  >
                    {b.label}
                    <small>{b.id === 'cat' ? 'Wherever the cat likes' : zones[b.zone].label}</small>
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </Modal>
      )}
      {panel === 'Menu' && (
        <Modal title={panel} kind="menu" close={() => setPanel(null)}>
          <h2>{panel}</h2>
          <div className="portfolio-actions">
            <a href="#portfolio/about">Professional portfolio ↗</a>
            <a href="#loft/intro">Replay the intro</a>
            <a href="#">Return to title</a>
          </div>
          <label>
            <span>Look sensitivity</span>
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={speed}
              style={{ '--at': `${((speed - 0.3) / 2.2) * 100}%` } as CSSProperties}
              onChange={(e) => {
                controls.prefs.sensitivity = e.target.valueAsNumber
                setSpeed(e.target.valueAsNumber)
              }}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={s.light}
              onChange={() => send({ type: 'pref', key: 'light' })}
            />
            Light quality
          </label>
          <label>
            <input
              type="checkbox"
              disabled={motion}
              checked={still}
              onChange={() => send({ type: 'pref', key: 'still' })}
            />
            Reduce motion{motion ? ' (system)' : ''}
          </label>
          <button
            onClick={() => {
              api.current?.home()
              setPanel(null)
            }}
          >
            Go back to the door
          </button>
          <section className="finds">
            <h3>
              Little discoveries · {found.length} / {Object.keys(secrets).length}
            </h3>
            {found.length ? (
              <ul>
                {found.map((id) => (
                  <li key={id}>{secrets[id]}</li>
                ))}
              </ul>
            ) : (
              <p>
                Nothing yet. The cat is a good place to start, and the cyberdeck answers to more than it
                admits.
              </p>
            )}
          </section>
        </Modal>
      )}
    </main>
  )
}
