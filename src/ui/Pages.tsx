import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { portfolio as copy } from '../content/portfolio'
import { cloud } from '../room/artPath'
import { Projects, SectionContent } from './Portfolio'
import type { State } from '../experience/story'

const icons = {
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5Z',
  options:
    'M3 6h6m4 0h8M3 18h10m4 0h4M3 12h2m4 0h12M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-4 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  arrow: 'M5 19 19 5M6 5h13v13',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  mouse: 'M5 9a7 7 0 1 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
  back: 'M20 12H4m7-7-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  cloud,
  music: 'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  shield: 'M12 2 3 6v6q1 7 9 10 8-3 9-10V6Z',
  pin: 'M19 10q0 5-7 12Q5 15 5 10a7 7 0 0 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  hint: 'M9 21h6M9 17c0-4-4-3-4-9a7 7 0 0 1 14 0c0 6-4 5-4 9Z',
  moon: 'M19 17A9 9 0 0 1 8 4a9 9 0 1 0 11 13Zm-3-14v6m-3-3h6m2 4v3m-1.5-1.5h3',
}
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}
export function Modal({
  kind,
  title,
  close,
  children,
}: {
  kind: string
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={kind}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current && kind !== 'inspect') close()
      }}
    >
      <article>
        <button className="dismiss" onClick={close} aria-label={kind === 'inspect' ? 'Back' : 'Close'}>
          {kind === 'inspect' ? (
            <>
              <Icon name="back" />
              Back
            </>
          ) : (
            <Icon name="close" />
          )}
        </button>
        {children}
      </article>
    </dialog>
  )
}
export function Inspection({
  state: s,
  arrived,
  operate,
  back,
  done,
  children,
}: {
  state: State
  arrived: boolean
  operate: () => void
  back: () => void
  done: boolean
  /** More controls for the same object, when the room has them. */
  children?: ReactNode
}) {
  const item = s.focus!
  return (
    <Modal title={item.label} kind="inspect" close={back}>
      {arrived && (
        <section className={'page ' + item.action}>
          {item.action === 'read' ? (
            <>
              <small>
                {copy.place} · {copy.time} AM
              </small>
              <h2>Where it started</h2>
              <p>
                I’m Hichu. School was where I found a place for basketball, NCC and my interest in what
                computers can do.
              </p>
              <SectionContent section="education" />
              <div className="portfolio-actions">
                <a href="#portfolio/honours">Leadership &amp; honours ↗</a>
                <a href="#portfolio/coursework">Coursework ↗</a>
              </div>
              <div className="sketch">
                <Icon name="cloud" />
                <span>{copy.projects[2].name}</span>
              </div>
            </>
          ) : item.action === 'browse' ? (
            <>
              <h2>Projects</h2>
              <Projects />
            </>
          ) : (
            <>
              <small>{item.label}</small>
              {item.section && (
                <>
                  <h2>{item.heading}</h2>
                  <SectionContent section={item.section} project={item.project} />
                </>
              )}
              {item.action === 'toggleLight' && (
                <>
                  <h2>{copy.firstLight}</h2>
                  <p>{copy.introduction}</p>
                  <a href="#portfolio/about">About me ↗</a>
                  <button onClick={operate}>Turn {s.lamp ? 'off' : 'on'}</button>
                </>
              )}
              {item.action === 'look' && (
                <>
                  <h2>Still building</h2>
                  <p>{copy.horizon}</p>
                  <a href="#portfolio/contact">Get in touch ↗</a>
                </>
              )}
              {item.action === 'time' && (
                <button onClick={operate}>Use {s.full ? '12' : '24'}-hour time</button>
              )}
              {item.action === 'pull' && (
                <>
                  <button onClick={operate}>{s.drawer ? 'Close' : 'Open'} drawer</button>
                  {s.drawer && <a href="#portfolio/resume">Resume ↗</a>}
                </>
              )}
            </>
          )}
          {children}
          <button className="primary" onClick={back}>
            {done && s.mode === 'story'
              ? 'Finish story'
              : s.mode === 'story'
                ? 'Continue'
                : 'Back to room'}
          </button>
        </section>
      )}
    </Modal>
  )
}
