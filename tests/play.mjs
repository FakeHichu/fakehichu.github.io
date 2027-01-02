import { chromium } from 'playwright'
import { mkdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('review', { recursive: true })
const prod = process.env.PROD_URL || 'http://localhost:4173/',
  dev = process.env.DEV_URL || 'http://localhost:5173/'
const executablePath =
  process.env.BROWSER || (existsSync('/usr/bin/brave-browser') ? '/usr/bin/brave-browser' : undefined)
const launch = (extra = []) =>
  chromium.launch({
    executablePath,
    args: [
      ...(process.env.HARDWARE
        ? ['--use-gl=angle', '--use-angle=gl', '--enable-gpu']
        : ['--enable-unsafe-swiftshader']),
      ...extra,
    ],
  })
const browser = await launch()
const errors = [],
  warn = new Set()
let p
const button = (name) => p.getByRole('button', { name, exact: true })
const click = async (name) => button(name).click()
const shot = async (name) => {
  await p.waitForTimeout(365)
  await p.screenshot({ path: 'review/' + name + '.jpg', quality: 91 })
  console.log(name)
}
async function open(options = {}, url = prod) {
  await p?.close()
  p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
    if (m.type() === 'warning') warn.add(m.text().replace(/\[.WebGL-.*?\]/, ''))
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.on('requestfailed', (r) => errors.push(r.url()))
  if (url) {
    await p.goto(url)
    await ready()
  }
}
async function ready() {
  await button('Story mode').waitFor()
  await p.waitForFunction(() => document.querySelector('canvas')?.width > 10)
  await p.evaluate(() => document.fonts.ready)
}
const settle = async () =>
  p.waitForFunction(() => document.querySelector('#cue')?.style.visibility === 'visible')
async function inspect(name) {
  await p.getByRole('dialog', { name, exact: true }).waitFor()
  await p.locator('.page').waitFor()
}
const point = {
  'Desk lamp': [504, 400],
  Journal: [530, 572],
  Monitor: [769, 447],
  Window: [1147, 278],
  'Desk drawer': [429, 643],
  'Desk clock': [597, 542],
}
async function pointer() {
  await open({}, null)
  await p.addInitScript(() => {
    let draws = 0
    window.frameCounts = []
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const fn = WebGL2RenderingContext.prototype[k]
      WebGL2RenderingContext.prototype[k] = function (...a) {
        draws++
        return fn.apply(this, a)
      }
    }
    function count() {
      if (draws && window.frameCounts.length < 15) window.frameCounts.push(draws)
      draws = 0
      requestAnimationFrame(count)
    }
    count()
  })
  await p.goto(prod)
  await ready()
  await shot('opening')
  console.log(
    'Cold load',
    await p.evaluate(() => {
      const entries = [
        ...performance.getEntriesByType('navigation'),
        ...performance.getEntriesByType('resource'),
      ]
      const gl = document.querySelector('canvas').getContext('webgl2')
      return {
        drawCalls: window.frameCounts,
        requests: entries.map((r) => [r.name.split('/').pop(), r.transferSize]),
        bytes: entries.reduce((a, r) => a + r.transferSize, 0),
        renderer: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
      }
    }),
  )
  console.log(
    'rAF FPS',
    await p.evaluate(
      () =>
        new Promise((resolve) => {
          let n = 0
          const start = performance.now()
          function tick(t) {
            if (t - start > 2500) resolve((++n * 1000) / (t - start))
            else {
              n++
              requestAnimationFrame(tick)
            }
          }
          requestAnimationFrame(tick)
        }),
    ),
  )
  await click('Story mode')
  await settle()
  for (const name of ['Desk lamp', 'Journal', 'Monitor', 'Window']) {
    await settle()
    await p.mouse.click(...point[name])
    await inspect(name)
    if (name === 'Monitor')
      for (const x of ['02:17 AM', 'Defensive Network Honeypot', 'MoosicH'])
        await p.getByText(x, { exact: false }).first().waitFor()
    await shot(name.toLowerCase().replace(' ', '-'))
    if (name === 'Desk lamp') {
      await click('Turn off')
      await p.waitForTimeout(520)
      await shot('off')
      await click('Turn on')
    }
    await click(name === 'Window' ? 'Finish story' : 'Continue')
  }
  await shot('finish')
  await click('Replay')
  await settle()
  await p.getByText('Story · 0 / 4').waitFor()
  await click('Back')
  await click('Enter my room')
  await p.mouse.click(...point.Window)
  await inspect('Window')
  await p.keyboard.press('Escape')
  await p.waitForTimeout(1700)
  await p.mouse.dblclick(...point.Monitor)
  await p.locator('dialog .dismiss').click()
  assert.equal(await p.locator('dialog').count(), 0)
  console.log('Cancelled repeated tap')
  await p.waitForTimeout(1700)
  for (const name of ['Desk drawer', 'Desk clock']) {
    await p.mouse.click(...point[name])
    await inspect(name)
    await shot(name.replace(' ', '-'))
    if (name === 'Desk drawer') {
      await click('Close drawer')
      await button('Open drawer').waitFor()
    } else await button('Use 12-hour time').waitFor()
    await click('Back to room')
    await p.waitForTimeout(1600)
  }
  await p.reload()
  await ready()
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('0217-room-v1')).full), true)
  await p.mouse.move(745, 437)
  await p.mouse.down()
  await p.mouse.move(824, 410, { steps: 3 })
  await p.mouse.up()
  assert.equal(await p.locator('dialog').count(), 0)
  await shot('drag')
}
async function matrix() {
  await open({ reducedMotion: 'reduce', viewport: { width: 1120, height: 700 } }, null)
  for (const layout of ['Corner', 'Window'])
    for (const lamp of ['enamelArc', 'pleated']) {
      const key = layout + '-' + lamp
      await p.goto(dev + '?layout=' + layout + '&lamp=' + lamp)
      await ready()
      if (key !== 'Corner-enamelArc') {
        assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('0217-room-v1')).seen), [
          'firstLight',
          'introduction',
          'work',
        ])
      }
      await shot(key)
      console.log('draw calls', await p.locator('canvas').getAttribute('data-draws'))
      await click('Settings')
      await click('Replay story')
      for (const name of ['Desk lamp', 'Journal', 'Monitor']) {
        await settle()
        const { x, y } = await p.locator('#cue').boundingBox()
        await p.mouse.click(x, y)
        await inspect(name)
        if (name === 'Desk lamp') {
          await click('Turn off')
          await click('Turn on')
          await shot(key + '-light')
        }
        if (name === 'Journal') await p.getByText('Where it started', { exact: true }).waitFor()
        if (name === 'Monitor')
          await p.getByText('Defensive Network Honeypot', { exact: false }).waitFor()
        await click('Continue')
      }
      await settle()
      await p.setViewportSize({ width: 390, height: 844 })
      await p.waitForTimeout(300)
      await click('Hint')
      await shot(key + '-portrait')
      const label = await p.locator('#cue span').boundingBox()
      assert(label.x >= 0 && label.x + label.width <= 390, 'Window hint leaves the screen')
      const windowCue = await p.locator('#cue').boundingBox()
      await p.mouse.click(windowCue.x, windowCue.y)
      await inspect('Window')
      await click('Finish story')
      await click('Replay')
      for (const name of ['Desk lamp', 'Journal', 'Monitor']) {
        await settle()
        const { x, y } = await p.locator('#cue').boundingBox()
        await p.mouse.click(x, y)
        await inspect(name)
        await click('Continue')
      }
      await p.setViewportSize({ width: 1120, height: 700 })
      await settle()
    }
}
async function keyboard() {
  await open({ reducedMotion: 'reduce', viewport: { width: 1000, height: 660 } })
  async function tab(name, key = 'Enter') {
    const goal = button(name)
    for (let i = 0; i < 20; i++) {
      if (await goal.evaluate((el) => el === document.activeElement)) {
        await p.keyboard.press(key)
        return
      }
      await p.keyboard.press('Tab')
    }
    throw Error('Tab did not reach ' + name)
  }
  await tab('Contents')
  await button('About me').waitFor()
  await p.keyboard.press('Escape')
  assert(await button('Contents').evaluate((el) => el === document.activeElement))
  await tab('Story mode', 'Space')
  for (const name of ['Desk lamp', 'Journal', 'Monitor', 'Window']) {
    await tab('Explore objects')
    await tab(name, 'Space')
    await inspect(name)
    if (name === 'Window') await tab('Finish story')
    else {
      await p.keyboard.press('Escape')
      await p.locator('dialog').waitFor({ state: 'detached' })
      assert(
        await button('Explore objects').evaluate((el) => el === document.activeElement),
        'Focus lost after ' + name,
      )
    }
  }
  await tab('Keep exploring')
  await button('View ending').waitFor()
  console.log('Keyboard route and focus passed')
}
async function mobile() {
  await open(
    { hasTouch: true, isMobile: true, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } },
    null,
  )
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('disabled')
      },
    }),
  )
  await p.goto(prod)
  await shot('phone')
  await button('Story mode').tap()
  await button('Hint').tap()
  await button('Desk lamp').tap()
  await inspect('Desk lamp')
  await button('Continue').tap()
  await settle()
  const journalCue = await p.locator('#cue').boundingBox()
  await p.touchscreen.tap(journalCue.x, journalCue.y)
  await inspect('Journal')
  await shot('phone-journal')
  await button('Continue').tap()
  await button('Explore objects').tap()
  await p.getByRole('button', { name: /Monitor/ }).tap()
  await inspect('Monitor')
  await shot('phone-work')
  await button('Continue').tap()
  await button('Back').tap()
  await button('Settings').tap()
  await p.getByLabel('Light quality').check()
  await button('Close').tap()
  await button('Contents').tap()
  await shot('phone-portfolio')
  assert(await p.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth))
  await button('Close').tap()
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForTimeout(400)
  await shot('landscape')
  await button('Explore objects').tap()
  await p.getByRole('button', { name: /Monitor/ }).tap()
  await inspect('Monitor')
  await shot('landscape-work')
  await p.locator('dialog .dismiss').tap()
  await p.evaluate(() =>
    document
      .querySelector('canvas')
      .getContext('webgl2')
      .getExtension('WEBGL_lose_context')
      .loseContext(),
  )
  await button('Retry room').waitFor()
  await click('Contents')
  await button('About me').waitFor()
  await click('Close')
  await click('Retry room')
  await ready()
  console.log('Touch, unavailable storage and context recovery passed')
}
async function fallback() {
  const other = await launch(['--disable-webgl'])
  try {
    await p?.close()
    p = await other.newPage()
    await p.goto(prod)
    await button('Contents').click()
    await button('About me').waitFor()
    await button('Projects').waitFor()
    await shot('no-webgl')
    await click('Close')
    await button('Retry room').waitFor({ timeout: 22000 })
  } finally {
    await other.close()
  }
  await p?.close()
  p = await browser.newPage()
  await p.route('**/Room-*.js', (r) => r.abort())
  await p.goto(prod)
  await button('Retry room').waitFor()
  await click('Contents')
  await button('Projects').waitFor()
  console.log('WebGL disabled and failed lazy import passed')
}
const tests = { pointer, matrix, keyboard, mobile, fallback }
try {
  for (const [key, run] of Object.entries(tests))
    if (!process.argv[2] || process.argv[2] === key) await run()
  assert.deepEqual(errors, [])
} catch (e) {
  if (!p.isClosed()) await shot('failure')
  throw e
} finally {
  console.log({ errors, warn: [...warn].slice(0, 6) })
  await browser.close()
}
