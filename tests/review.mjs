// Check live controls, geometry swaps, UI-free camera shots and portrait fit.
// Normal journeys, storage denial and WebGL failure are covered by play.mjs.
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath:
    process.env.BROWSER || (existsSync('/usr/bin/brave-browser') ? '/usr/bin/brave-browser' : undefined),
  args: ['--use-gl=angle', '--use-angle=gl', '--enable-gpu'],
})
const p = await b.newPage({
  permissions: ['clipboard-read', 'clipboard-write'],
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
})
p.setDefaultTimeout(13000)
const errors = []
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.error(m.text().slice(0, 1200))
    errors.push(m.text())
  }
})
p.on('pageerror', (e) => {
  console.error(e)
  errors.push(String(e))
})
p.on('requestfailed', (r) => errors.push(r.url()))
const path = 'review/02A/'
mkdirSync(path, { recursive: true })
const shot = async (name) => {
  await p.waitForTimeout(460)
  await p.screenshot({ path: path + name + '.jpg', quality: 94 })
  console.log(name)
}
const label = (k) => p.locator('aside').getByLabel(new RegExp('^' + k))
const select = (k, v) => label(k).selectOption(v)
const press = () => p.keyboard.press('h')
const clean = async (name) => {
  await press()
  await shot(name)
  await press()
}
try {
  await p.goto('http://localhost:5173/?inspect')
  await p.getByText('Story mode').waitFor()
  await p.evaluate(() => document.fonts.ready)
  await p.locator('aside').waitFor()
  await clean('10-cinematic')
  for (const [view, name] of [
    ['Workstation', '03-workstation'],
    ['Window', '04-window'],
    ['Bed & shelf', '05-bed'],
  ]) {
    await select('View', view)
    await clean(name)
  }
  if (!process.argv.includes('--quick')) {
    await select('View', 'Opening')
    await label('Intensity').fill('0')
    await clean('06-lamp-off')
    await label('Intensity').fill('1.12')
    await select('Layout', 'Window')
    await clean('07-window-layout')
    await select('Layout', 'Corner')
    await select('Lamp', 'pleated')
    await clean('08-pleated')
    await select('Materials', 'Sage')
    await select('Light', 'ceiling')
    await label('Colour').fill('#dda765')
    await label('Intensity').fill('.85')
    await label('Exposure').fill('1.2')
    await p.getByText('Environment').click()
    await label('rain').uncheck()
    await p.getByText('Copy JSON').click()
    const s = JSON.parse(await p.evaluate(() => navigator.clipboard.readText()))
    assert(
      s.lights.ceiling.color === '#dda765' &&
        s.lights.ceiling.intensity === 0.85 &&
        s.exposure === 1.2 &&
        !s.effects.rain &&
        s.preset === 'Sage',
    )
    await p.getByText('Restore defaults').click()
    assert.equal(await label('Lamp').inputValue(), 'enamelArc')
    await p.goto('http://localhost:4173/?inspect&layout=Window')
    await p.getByText('Story mode').waitFor()
    assert.equal(await p.locator('aside').count(), 0)
    await p.evaluate(() => document.fonts.ready)
    await shot('02-opening')
    await p.setViewportSize({ width: 390, height: 844 })
    await shot('09-mobile')
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
