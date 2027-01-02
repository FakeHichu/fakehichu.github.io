import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useCallback,
  useMemo,
  useReducer,
  useState,
  useRef,
} from 'react'
import { createRoot } from 'react-dom/client'
import { initial, missing, reduce, save } from './experience/story'
import { items, type Binding } from './room/objects'
import { portfolio as copy } from './content/portfolio'
import { asset, PortfolioPage, ResumeText, SectionContent, readRoute, sectionKeys } from './ui/Portfolio'
import { sections, type Section } from './content/portfolio'
import { Icon, Inspection, Modal } from './ui/Pages'
import { Boundary } from './ui/Boundary'
import { Opening } from './loft/Opening'
import { v2 } from './switch'
import '@fontsource-variable/manrope'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource-variable/doto'
import './ui/styles.css'
import './loft/type.css'

import { defaults } from './room/settings'
const Inspector =
  import.meta.env.DEV && new URLSearchParams(location.search).has('inspect')
    ? lazy(() => import('./ui/Inspector'))
    : null
document.title = copy.title
if (v2) document.documentElement.dataset.look = 'loft'
const media = matchMedia('(prefers-reduced-motion: reduce)')
function App() {
  const [route, setRoute] = useState(readRoute)
  const [section, setSection] = useState<Section>()
  const [loadRoom, enableRoom] = useState(
    () => !matchMedia('(max-width: 650px), (pointer: coarse)').matches || !!Inspector,
  )
  const [pending, setPending] = useState<'story' | 'free'>()
  useEffect(() => {
    const onHash = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    document.title =
      route && route !== 'print'
        ? sections[route] + ' | ' + copy.fullName
        : route === 'print'
          ? 'Resume | ' + copy.fullName
          : copy.title
  }, [route])
  const [config, change] = useState(defaults)
  const [s, send] = useReducer(reduce, undefined, () => initial())
  const [panel, setPanel] = useState<'Contents' | 'Settings' | 'Explore objects' | null>(null)
  const [hover, setHover] = useState<string>()
  const [attempt, retry] = useReducer((n) => n + 1, 0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [motion, setMotion] = useState(media.matches)
  const [hidden, hide] = useState(document.hidden)
  const [hint, setHint] = useState(false)
  const [arrived, arrive] = useState<string | null>(null)
  const ready = useCallback(() => setStatus('ready'), [])
  const fail = useCallback(() => setStatus('failed'), [])
  const Room = useMemo(() => lazy(() => import('./room/Room')), [attempt])
  const trigger = useRef<HTMLButtonElement>(null)
  const story = s.mode === 'story',
    entry = s.mode === 'entry',
    ok = status === 'ready'
  const next = items.find((b) => b.discovery && b.discovery === missing(s))
  const cue = items.find((b) => b.id === hover) ?? (story ? next : undefined)
  const close = () => setPanel(null)
  const back = () => {
    send({ type: 'back' })
    arrive(null)
    setHint(false)
  }
  function start(mode: 'story' | 'free') {
    if (!ok) {
      enableRoom(true)
      setPending(mode)
      return
    }

    send({ type: 'start', mode })
    setHint(false)
  }
  function visit(item: Binding) {
    close()
    setHover(undefined)
    setHint(false)
    arrive(null)
    send({ type: 'visit', item })
  }
  useEffect(() => {
    save(s)
  }, [s])
  useEffect(() => {
    function visibility() {
      hide(document.hidden)
    }
    function reduced() {
      setMotion(media.matches)
    }
    document.addEventListener('visibilitychange', visibility)
    media.addEventListener('change', reduced)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      media.removeEventListener('change', reduced)
    }
  }, [])
  useEffect(() => {
    if (status === 'failed') {
      send({ type: 'home' })
      return
    }
    if (status !== 'loading' || !loadRoom || route) return
    const timer = setTimeout(fail, 18000)
    return () => clearTimeout(timer)
  }, [status, fail, loadRoom, route])
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]') && !entry) send({ type: 'home' })
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [entry])
  useEffect(() => {
    if (ok && pending) {
      send({ type: 'start', mode: pending })
      setPending(undefined)
    }
  }, [ok, pending])
  useEffect(() => {
    if (route) {
      setPanel(null)
      if (s.focus) send({ type: 'home' })
    }
  }, [route, s.focus])
  const enterRoom = () => {
    location.hash = ''
    enableRoom(true)
  }
  if (route === 'print')
    return (
      <main className="resume-print">
        <nav className="portfolio-actions">
          <a href="#portfolio/resume">← Resume</a>
          <button className="print-button" onClick={() => window.print()}>
            Print / save as PDF
          </button>
        </nav>
        <ResumeText />
      </main>
    )
  if (route) return <PortfolioPage current={route} />
  const explore = (
    <button className="explore" ref={trigger} onClick={() => setPanel('Explore objects')}>
      <Icon name="grid" />
      Explore objects
    </button>
  )
  const portfolio = (
    <button
      onClick={() => {
        setSection(undefined)
        setPanel('Contents')
      }}
    >
      Contents <Icon name="grid" />
    </button>
  )
  return (
    <main data-hide={config.hide} data-still={s.still || motion} className={entry ? 'entry' : ''}>
      {!ok && (
        <div
          className="scene-poster"
          style={{ backgroundImage: 'url(' + asset('room-poster.jpg') + ')' }}
        />
      )}
      {loadRoom && status !== 'failed' && (
        <div className="scene" aria-hidden="true">
          <Boundary key={attempt} fail={fail}>
            <Suspense fallback={null}>
              <Room
                config={config}
                state={{ ...s, still: s.still || motion }}
                paused={hidden || !!panel}
                blocked={!!panel || s.ending}
                cue={!s.focus && !panel && !s.ending ? cue?.id : undefined}
                ready={ready}
                arrive={(id) => {
                  arrive(id)
                  if (id) send({ type: 'arrive', id })
                }}
                fail={fail}
                hover={setHover}
                select={(id) => visit(items.find((b) => b.id === id)!)}
              />
            </Suspense>
          </Boundary>
        </div>
      )}
      <div className="vignette" />
      <div id="cue">{(hover || hint) && cue && <span>{cue.label}</span>}</div>
      <header>
        {entry ? (
          <div className="title">
            <div className="brand">
              <Icon name="moon" />
              <i />
            </div>
            <h1>
              {copy.time} <em>AM</em>
            </h1>
            <p className="owner">{copy.fullName}</p>
            <p className="field">{copy.field}</p>
          </div>
        ) : (
          <button onClick={() => send({ type: 'home' })}>
            <Icon name="back" />
            Back
          </button>
        )}
        <nav>
          {portfolio}
          <button aria-label="Settings" onClick={() => setPanel('Settings')}>
            <Icon name="options" />
          </button>
        </nav>
      </header>
      {loadRoom && !ok && (
        <section className="load" role="status">
          {status === 'failed' ? (
            <>
              <p>The 3D room couldn’t open.</p>
              <a href="#portfolio/about">View portfolio</a>
              <button
                onClick={() => {
                  if (attempt > 0) {
                    location.reload()
                    return
                  }
                  setStatus('loading')
                  retry()
                }}
              >
                Retry room
              </button>
            </>
          ) : (
            'Opening the room…'
          )}
        </section>
      )}
      {(ok || !loadRoom) && (
        <footer>
          <div className="modes">
            {entry ? (
              <>
                <button className="primary" onClick={() => start('story')}>
                  <Icon name="book" />
                  Story mode
                </button>
                <button onClick={() => start('free')}>
                  <Icon name="compass" />
                  Enter my room
                </button>
                <a className="room-portfolio-link" href="#portfolio/about">
                  View portfolio ↗
                </a>
              </>
            ) : story ? (
              <>
                <span className="progress" role="status">
                  Story · {s.seen.length} / 4
                </span>
                {next && (
                  <button onClick={() => (hint ? visit(next) : setHint(true))}>
                    <Icon name="hint" />
                    {hint ? next.label : 'Hint'}
                  </button>
                )}
              </>
            ) : (
              <button onClick={() => (!next ? send({ type: 'end' }) : start('story'))}>
                <Icon name="book" />
                {next ? 'Story mode' : 'View ending'}
              </button>
            )}
          </div>
          <div className="controls">
            <span>
              <Icon name="mouse" />
              Drag to look around
            </span>
            {ok && explore}
          </div>
        </footer>
      )}
      {s.focus && ok && (
        <Inspection
          state={s}
          back={back}
          arrived={arrived === s.focus.id}
          done={!next}
          operate={() => send({ type: 'visit', item: s.focus! })}
        />
      )}
      {s.ending && !panel && ok && (
        <Modal title="Story complete" kind="ending" close={() => start('free')}>
          <small>{copy.time} AM · Story complete</small>
          <h2>{copy.horizon}</h2>
          <button className="primary" onClick={() => start('free')}>
            Keep exploring
          </button>
          <button onClick={() => send({ type: 'replay' })}>Replay</button>
          <a href="#portfolio/contact">Contact ↗</a>
          <button onClick={() => send({ type: 'home' })}>Return to title</button>
          {portfolio}
        </Modal>
      )}
      {panel && (
        <Modal title={panel} close={close} kind="menu">
          {panel === 'Contents' ? (
            <>
              {section ? (
                <>
                  <button onClick={() => setSection(undefined)}>← Contents</button>
                  <h2>{sections[section]}</h2>
                  <SectionContent key={section} section={section} />
                </>
              ) : (
                <>
                  <h2>Contents</h2>
                  <nav aria-label="Contents" className="contents-list">
                    {sectionKeys.map((key, i) => (
                      <button key={key} onClick={() => setSection(key)}>
                        <small aria-hidden="true">{String(i + 1).padStart(2, '0')}</small>
                        {sections[key]}
                      </button>
                    ))}
                  </nav>
                  <div className="portfolio-actions">
                    <a href="#portfolio/about">View portfolio ↗</a>
                    <button
                      onClick={() => {
                        close()
                        enterRoom()
                      }}
                    >
                      Return to room
                    </button>
                    <button
                      onClick={() => {
                        close()
                        start('story')
                      }}
                    >
                      Story mode
                    </button>
                    <button
                      onClick={() => {
                        close()
                        start('free')
                      }}
                    >
                      Free exploration
                    </button>
                    <button onClick={() => setPanel('Settings')}>Settings</button>
                    <button
                      onClick={() => {
                        close()
                        if (ok) send({ type: 'replay' })
                        else {
                          send({ type: 'replay' })
                          enableRoom(true)
                        }
                      }}
                    >
                      Replay introduction
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <h2>{panel}</h2>
              {panel === 'Settings' ? (
                <>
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
                      checked={motion || s.still}
                      onChange={() => send({ type: 'pref', key: 'still' })}
                    />
                    Reduce motion{motion ? ' (system)' : ''}
                  </label>
                  {ok && (
                    <button
                      onClick={() => {
                        close()
                        send({ type: 'replay' })
                        setHint(false)
                      }}
                    >
                      Replay story
                    </button>
                  )}
                  <button
                    onClick={() => {
                      close()
                      send({ type: 'reset' })
                    }}
                  >
                    Reset progress and settings
                  </button>
                </>
              ) : (
                items.map((b) => (
                  <button
                    aria-label={b.label}
                    aria-description={
                      b.discovery && s.seen.includes(b.discovery) ? 'Discovered' : undefined
                    }
                    key={b.id}
                    onClick={() => {
                      trigger.current?.focus()
                      visit(b)
                    }}
                  >
                    {b.label}
                    <span aria-hidden="true">
                      {b.discovery && s.seen.includes(b.discovery) ? '✓' : '→'}
                    </span>
                  </button>
                ))
              )}
            </>
          )}
        </Modal>
      )}
      {Inspector && (
        <Suspense>
          <Inspector config={config} change={change} />
        </Suspense>
      )}
    </main>
  )
}
function Root() {
  const [reading, setReading] = useState(() => !!readRoute())
  // Layout effect, so this listener runs before App's and the original room never starts loading.
  useLayoutEffect(() => {
    const change = () => setReading(!!readRoute())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return v2 && !reading ? <Opening /> : <App />
}
createRoot(document.getElementById('root')!).render(<Root />)
