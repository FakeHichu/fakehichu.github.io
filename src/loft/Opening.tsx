import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { portfolio as copy } from '../content/portfolio'
import { Icon } from '../ui/Pages'
import { asset } from '../ui/Portfolio'
import { Boundary } from '../ui/Boundary'
import SpotlightCard from '../ui/react-bits/SpotlightCard'
import { palette } from './tones'
import { webgl } from './webgl'
import './loft.css'

const Loft = lazy(() => import('./Loft'))
const Intro = lazy(() => import('./Intro').then((m) => ({ default: m.Intro })))
// The opening plays once for each visitor. #loft/intro plays it again.
const seen = '0217-loft-intro'
// Also kept in memory, for browsers that block storage.
let watched = false
const fresh = () => {
  if (!webgl()) return false
  if (location.hash === '#loft/intro') return true
  if (watched) return false
  try {
    return !localStorage.getItem(seen)
  } catch {
    return true
  }
}
const read = () => (/^#loft(\/story|\/intro)?$/.test(location.hash) ? location.hash : '')

function Trouble() {
  return (
    <section className="load loft-load" role="alert">
      <p>The loft couldn’t open.</p>
      <a href="#portfolio/about">Professional portfolio</a>
      <button onClick={() => location.reload()}>Try again</button>
    </section>
  )
}
/** The V2 front door. Nothing three-dimensional loads until the visitor asks for it. */
export function Opening() {
  const [hash, setHash] = useState(read)
  const [failed, fail] = useState(false)
  const [intro, setIntro] = useState(() => !!read() && fresh())
  const [arriving, setArriving] = useState(false)
  const broke = useCallback(() => fail(true), [])
  useEffect(() => {
    document.title = copy.title
  }, [])
  useEffect(() => {
    const change = () => {
      if (!read()) setArriving(false)
      if (read()) setIntro(fresh())
      setHash(read())
      fail(false)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const enter = useCallback(() => {
    try {
      localStorage.setItem(seen, '1')
    } catch {
      /* Private browsing can block storage. The opening then plays on each visit. */
    }
    watched = true
    setIntro(false)
    setArriving(true)
    if (location.hash === '#loft/intro') location.replace('#loft')
  }, [])
  const poster = (
    <div className="scene-poster" style={{ backgroundImage: 'url(' + asset('loft-poster.jpg') + ')' }} />
  )
  if (hash)
    return failed ? (
      <main>
        {poster}
        <Trouble />
      </main>
    ) : (
      <Boundary key={intro ? 'intro' : 'loft'} fail={intro ? enter : broke}>
        <Suspense
          fallback={
            <main>
              {poster}
              <section className="load loft-load" role="status">
                <p>Finding the keys…</p>
                <a href="#portfolio/about">Professional portfolio</a>
              </section>
            </main>
          }
        >
          {intro ? (
            <Intro done={enter} />
          ) : (
            <Loft story={hash.endsWith('story')} arriving={arriving} fail={broke} />
          )}
        </Suspense>
      </Boundary>
    )
  return (
    <main className="entry" style={palette('story')}>
      {poster}
      <div className="vignette" />
      <header>
        <div className="title">
          <div className="brand">
            <Icon name="moon" />
            <i />
          </div>
          <h1>
            {copy.time} <em>AM</em>
          </h1>
          <p className="owner">{copy.fullName}</p>
          <p className="field">Come in. Mind the cat.</p>
        </div>
      </header>
      <footer>
        <nav className="choices" aria-label="Choose an experience">
          <SpotlightCard className="primary" spotlightColor="#ffffff" intensity={0.5}>
            <a href="#portfolio/about">
              <strong>Professional portfolio</strong>
              <span>Projects, skills, résumé and contact</span>
            </a>
          </SpotlightCard>
          <SpotlightCard spotlightColor="#ffcf8a" intensity={0.28} borderGlow={0.9}>
            <a href="#loft">
              <strong>Walk around the loft</strong>
              <span>In 3D, with things to pick up</span>
            </a>
          </SpotlightCard>
        </nav>
      </footer>
    </main>
  )
}
