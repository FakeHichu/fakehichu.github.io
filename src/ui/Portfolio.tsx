import { useEffect, useRef, useState } from 'react'
import {
  identity,
  education,
  skills,
  honours,
  coursework,
  behind,
  projects,
  resumeFile,
  sections,
  type Section,
} from '../content/portfolio'
import './portfolio.css'

export const asset = (file: string) => import.meta.env.BASE_URL + file
export const sectionKeys = Object.keys(sections) as Section[]
type Project = (typeof projects)[number]

function ProjectArt({ project }: { project: Project }) {
  return (
    <div className={'project-art art-' + project.id} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}
export function Projects({ initial }: { initial?: string }) {
  const [selected, select] = useState(initial)
  const heading = useRef<HTMLHeadingElement>(null)
  const changing = useRef(false)
  useEffect(() => {
    if (changing.current) heading.current?.focus()
  }, [selected])
  const project = projects.find((item) => item.id === selected)
  function open(id?: string) {
    changing.current = true
    select(id)
  }
  return project ? (
    <div className="project-detail">
      <button className="text-button" onClick={() => open()}>
        ← All projects
      </button>
      <ProjectArt project={project} />
      <p className="eyebrow">
        {project.category}
        {project.status && ' · ' + project.status}
      </p>
      <h3 tabIndex={-1} ref={heading}>
        {project.name}
      </h3>
      <p>{project.description}</p>
      <ul className="technology" aria-label="Technologies">
        {project.tech.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <details>
        <summary>Features</summary>
        <ul>
          {project.features.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
      <details>
        <summary>What I worked on</summary>
        <p>{project.contribution}</p>
      </details>
      <details>
        <summary>Technical highlights</summary>
        <p>{project.highlight}</p>
      </details>
      {project.url && (
        <a href={project.url} target="_blank" rel="noreferrer">
          GitHub repository ↗
        </a>
      )}
    </div>
  ) : (
    <div className="project-directory">
      <h3 tabIndex={-1} ref={heading}>
        Project directory
      </h3>
      {projects.map((item) => (
        <button className="project-row" key={item.id} onClick={() => open(item.id)}>
          <ProjectArt project={item} />
          <span>
            <strong>{item.name}</strong>
            <small>{item.category}</small>
          </span>
          <span aria-hidden="true">↗</span>
        </button>
      ))}
    </div>
  )
}

function Contact() {
  const [result, setResult] = useState('')
  const address = useRef<HTMLInputElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(identity.email)
      setResult('Email copied.')
    } catch {
      address.current?.focus()
      address.current?.select()
      setResult('Email selected. Use your device’s copy command.')
    }
  }
  return (
    <div className="contact-card">
      <p>
        Have something interesting in mind?
        <br />
        I’d love to hear about it.
      </p>
      <input aria-label="Email address" ref={address} value={identity.email} readOnly />
      <div className="portfolio-actions">
        <a href={'mailto:' + identity.email}>Write an email ↗</a>
        <button onClick={copy}>Copy email</button>
        <a href={identity.github} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </div>
      <p role="status">{result}</p>
    </div>
  )
}

export function ResumeText() {
  return (
    <>
      <h1>{identity.fullName}</h1>
      <p>
        {identity.field} · {identity.location}
        <br />
        {identity.email} · {identity.github.replace('https://', '')}
      </p>
      <h2>Profile</h2>
      <p>{identity.intro[0]}</p>
      <h2>Education</h2>
      {education.map((item) => (
        <p key={item.date}>
          <strong>{item.school}</strong> · {item.date}
          <br />
          {item.detail}
        </p>
      ))}
      <h2>Selected projects</h2>
      {projects.map((item) => (
        <p key={item.id}>
          <strong>{item.name}</strong> · {item.tech.join(', ')}
          <br />
          {item.description}
        </p>
      ))}
      <h2>Technical skills</h2>
      {skills.map(([key, value]) => (
        <p key={key}>
          <strong>{key}</strong> · {value}
        </p>
      ))}
      <h2>Leadership and honours</h2>
      {honours.map(([key, ...items]) => (
        <p key={key}>
          <strong>{key}</strong> · {items.join(' · ')}
        </p>
      ))}
      <h2>Coursework</h2>
      <p>{coursework} · In progress</p>
    </>
  )
}
function Resume() {
  return (
    <div>
      <div className="portfolio-actions">
        <a href={asset(resumeFile)} target="_blank" rel="noreferrer">
          View PDF ↗
        </a>
        <a href={asset(resumeFile)} download={resumeFile}>
          Download PDF
        </a>
        <a href="#resume-print">Print resume</a>
      </div>
      <div className="resume-paper">
        <ResumeText />
      </div>
    </div>
  )
}

export function SectionContent({ section, project }: { section: Section; project?: string }) {
  switch (section) {
    case 'about':
      return (
        <>
          <p className="eyebrow">
            {identity.field} · {identity.location}
          </p>
          {identity.intro.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </>
      )
    case 'projects':
      return <Projects initial={project} />
    case 'education':
      return (
        <ol className="timeline">
          {education.map((item) => (
            <li key={item.date}>
              <small>{item.date}</small>
              <h3>{item.school}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ol>
      )
    case 'skills':
      return (
        <>
          <dl className="skill-list">
            {skills.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <a href="#portfolio/projects">See where I use these tools ↗</a>
        </>
      )
    case 'honours':
      return (
        <div className="honours">
          {honours.map(([label, ...items]) => (
            <div key={label}>
              <h3>{label}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )
    case 'coursework':
      return (
        <p>
          {coursework} <small> · In progress</small>
        </p>
      )
    case 'behind':
      return <p>{behind}</p>
    case 'contact':
      return <Contact />
    case 'resume':
      return <Resume />
  }
}

export function readRoute(hash = location.hash): Section | 'print' | null {
  if (hash === '#resume-print') return 'print'
  if (hash === '#portfolio') return 'about'
  const candidate = hash.match(/^#portfolio\/([a-z]+)$/)?.[1]
  return candidate && Object.hasOwn(sections, candidate) ? (candidate as Section) : null
}

export function PortfolioPage({ current }: { current: Section }) {
  const content = useRef<HTMLElement>(null)
  useEffect(() => {
    content.current?.focus()
    window.scrollTo(0, 0)
  }, [current])
  return (
    <main className="portfolio-page">
      <div className="portfolio-mast">
        <a href="#">← Return to room</a>
        <a href="#portfolio/about">02:17 AM</a>
        <a href={identity.github} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </div>
      <div className="portfolio-layout">
        <nav aria-label="Portfolio sections">
          {sectionKeys.map((key) => (
            <a key={key} href={'#portfolio/' + key} aria-current={key === current ? 'page' : undefined}>
              {sections[key]}
            </a>
          ))}
        </nav>
        <section className="portfolio-reading" ref={content} tabIndex={-1}>
          <p className="eyebrow">{identity.fullName}</p>
          <h1>{sections[current]}</h1>
          <SectionContent key={current} section={current} />
        </section>
      </div>
    </main>
  )
}
