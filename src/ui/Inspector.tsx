import { useEffect, useState } from 'react'
import { defaults, shots, type Settings } from '../room/settings'
import { layouts } from '../room/layouts'
import { presets } from '../room/finishes'
import './inspector.css'
export default function Inspector({
  config: c,
  change,
}: {
  config: Settings
  change: (s: Settings) => void
}) {
  const [source, select] = useState<keyof Settings['lights']>('lamp')
  const [message, status] = useState('')
  const update = (patch: Partial<Settings>) => {
    change({ ...c, ...patch })
    status('')
  }
  useEffect(() => {
    const toggle = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h' && !e.repeat) change({ ...c, hide: !c.hide })
    }
    window.addEventListener('keydown', toggle)
    return () => window.removeEventListener('keydown', toggle)
  }, [change, c])
  if (c.hide) return null
  const current = c.lights[source]
  function light(patch: Partial<typeof current>) {
    update({ lights: { ...c.lights, [source]: { ...current, ...patch } } })
  }
  const options = (names: readonly string[]) => names.map((n) => <option key={n}>{n}</option>)
  async function copy() {
    const value = JSON.stringify(c, null, 2)
    try {
      await navigator.clipboard.writeText(value)
      status('Copied')
    } catch {
      status(value)
    }
  }
  return (
    <aside className="inspector">
      <strong>Room inspection</strong>
      <label>
        Layout
        <select
          value={c.layout}
          onChange={(e) => update({ layout: e.target.value as Settings['layout'] })}
        >
          {options(Object.keys(layouts))}
        </select>
      </label>
      <label>
        Lamp
        <select value={c.lamp} onChange={(e) => update({ lamp: e.target.value as Settings['lamp'] })}>
          {options(['enamelArc', 'pleated'])}
        </select>
      </label>
      <label>
        Materials
        <select
          value={c.preset}
          onChange={(e) => update({ preset: e.target.value as Settings['preset'] })}
        >
          {options(Object.keys(presets))}
        </select>
      </label>
      <label>
        View
        <select value={c.shot} onChange={(e) => update({ shot: e.target.value as Settings['shot'] })}>
          {options(shots)}
        </select>
      </label>
      <label>
        Light
        <select value={source} onChange={(e) => select(e.target.value as typeof source)}>
          {options(Object.keys(c.lights))}
        </select>
      </label>
      <label>
        Colour
        <input type="color" value={current.color} onChange={(e) => light({ color: e.target.value })} />
      </label>
      <label>
        Intensity {current.intensity.toFixed(2)}
        <input
          type="range"
          min={0}
          max={2.5}
          step=".01"
          value={current.intensity}
          onChange={(e) => light({ intensity: +e.target.value })}
        />
      </label>
      <label>
        Exposure {c.exposure.toFixed(2)}
        <input
          type="range"
          min=".25"
          max="2"
          step=".01"
          value={c.exposure}
          onChange={(e) => update({ exposure: +e.target.value })}
        />
      </label>
      <details>
        <summary>Environment</summary>
        {(Object.keys(c.effects) as (keyof Settings['effects'])[]).map((k) => (
          <label key={k}>
            {k}
            <input
              type="checkbox"
              checked={c.effects[k]}
              onChange={() => update({ effects: { ...c.effects, [k]: !c.effects[k] } })}
            />
          </label>
        ))}
      </details>
      <button onClick={() => update({ hide: true })}>Hide / show · H</button>
      <button
        onClick={() => {
          select('lamp')
          update({ ...defaults, layout: 'Corner', lamp: 'enamelArc' })
        }}
      >
        Restore defaults
      </button>
      <button onClick={copy}>Copy JSON</button>
      {message === 'Copied' ? (
        <span role="status">Copied</span>
      ) : (
        message && <textarea readOnly value={message} onFocus={(e) => e.target.select()} />
      )}
    </aside>
  )
}
