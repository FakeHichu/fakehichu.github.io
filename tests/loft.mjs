// V2 loft browser suite. node tests/loft.mjs [entry|intro|walk|content|fun|story|exits|mobile|fallback]
import { chromium } from 'playwright'
import { mkdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
mkdirSync('review/loft', { recursive: true })
const base = process.env.LOFT_URL || 'http://localhost:5173/?v2'
const original = base.replace('?v2', '?v1')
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
const key = '0217-loft-v1'
const desk = { spot: { x: 4.9, y: 0, z: -2.4 }, yaw: 0 }
const errors = []
const button = (p, name) => p.getByRole('button', { name, exact: true })
const link = (p, name) => p.getByRole('link', { name, exact: true })
const dialog = (p, name) => p.getByRole('dialog', { name, exact: true })
const shot = async (p, name) => {
  await p.waitForTimeout(365)
  await p.screenshot({ path: 'review/loft/' + name + '.jpg', quality: 91 })
}
async function open(browser, { fresh, ...options } = {}) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
  // Every group but the intro's own behaves like a returning visitor.
  if (!fresh)
    await p.addInitScript(() => {
      try {
        localStorage.setItem('0217-loft-intro', '1')
      } catch {
        /* Blocked storage is one of the cases. */
      }
    })
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  p.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.url()))
  return p
}
const seed = (p, value) =>
  p.addInitScript(
    ([k, v]) => localStorage.getItem(k) === null && localStorage.setItem(k, v),
    [key, typeof value === 'string' ? value : JSON.stringify({ sensitivity: 1, ...value })],
  )
const frames = (p) =>
  p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
async function ready(p) {
  await p.waitForFunction(
    () =>
      document.querySelector('.loft:not(.intro) .scene canvas')?.width > 300 &&
      !document.querySelector('.loft-load'),
  )
  await frames(p)
}
async function enter(p, hash = '#loft') {
  await p.goto(base + hash)
  await ready(p)
}
const saved = (p) =>
  p.evaluate((k) => {
    window.dispatchEvent(new Event('pagehide'))
    return JSON.parse(localStorage.getItem(k))
  }, key)
/** Polls the persisted walker until the predicate, given as source, holds. */
const until = (p, test, arg) =>
  p.waitForFunction(
    ([k, source, a]) => {
      window.dispatchEvent(new Event('pagehide'))
      return new Function('s', 'a', 'return ' + source)(JSON.parse(localStorage.getItem(k)), a)
    },
    [key, test, arg],
    { polling: 100 },
  )

async function entry(browser) {
  const p = await open(browser)
  const requests = []
  p.on('request', (r) => requests.push(r.url()))
  await p.goto(base, { waitUntil: 'networkidle' })
  const portfolio = p.getByRole('link', { name: /^Professional portfolio/ })
  await portfolio.waitFor()
  await p.getByRole('link', { name: /^Walk around the loft/ }).waitFor()
  await shot(p, 'entry')
  const heavy = () =>
    requests.filter((u) => /\/loft\/(Loft\.tsx|Scene|world|explorer)|loft\.glb|three/.test(u))
  assert.deepEqual(heavy(), [], '3D modules requested on the opening')
  await portfolio.click()
  await p.getByRole('heading', { name: 'About me', exact: true }).first().waitFor()
  assert.equal(new URL(p.url()).hash, '#portfolio/about')
  await p.waitForLoadState('networkidle')
  assert.deepEqual(heavy(), [], '3D modules requested on the portfolio')
  await link(p, '← Return to room').click()
  await portfolio.waitFor()

  const direct = await open(browser)
  await direct.goto(base + '#portfolio/projects')
  await direct.getByRole('heading', { name: 'Projects', exact: true }).first().waitFor()
  const loft = await open(browser)
  await enter(loft)
  await button(loft, 'Explore objects').waitFor()
  const v1 = await open(browser)
  await v1.goto(original)
  await button(v1, 'Enter my room').waitFor()
}

/** A first visit: Thingy brings the card, it tells its memories down the hall, and it opens the door. */
async function intro(browser) {
  const seen = (p) => p.evaluate(() => localStorage.getItem('0217-loft-intro'))
  let p = await open(browser, { fresh: true })
  await p.goto(base)
  await p.getByRole('link', { name: /^Walk around the loft/ }).click()
  await button(p, 'Skip intro').waitFor()
  await p.getByText('is asleep.').waitFor()
  await button(p, 'Take the card').waitFor()
  await shot(p, 'intro-card')
  // The buttons take focus as they appear, so the keyboard alone is enough.
  await p.keyboard.press('Enter')
  await p.getByText('Hidhesh A Pillai (Hichu)').waitFor({ state: 'attached' })
  await p.waitForTimeout(1100)
  await shot(p, 'intro-read')
  await p.keyboard.press('Enter')
  // The first memory moves on by itself. The others are hurried along with the same key.
  await p.getByRole('heading', { name: 'Sainik School Amaravathinagar' }).waitFor()
  await p.getByRole('heading', { name: 'Computer Science & Cybersecurity' }).waitFor()
  for (const title of ['Four projects, so far', 'The fifth one is a room']) {
    await p.keyboard.press('Enter')
    await p.getByRole('heading', { name: title }).waitFor()
  }
  await p.keyboard.press('Enter')
  await button(p, 'Tap the card').waitFor()
  await p.keyboard.press('Enter')
  await p.getByText('Shoes off, please.').waitFor()
  await ready(p)
  assert.equal(await seen(p), '1')
  assert.equal(new URL(p.url()).hash, '#loft')
  await p.reload()
  await ready(p)
  assert.equal(await button(p, 'Skip intro').count(), 0, 'the intro played twice')
  await button(p, 'Menu').click()
  await link(p, 'Replay the intro').click()
  await button(p, 'Skip intro').waitFor()
  await p.keyboard.press('Escape')
  await ready(p)
  assert.equal(new URL(p.url()).hash, '#loft')

  p = await open(browser, { fresh: true, reducedMotion: 'reduce' })
  await p.goto(base + '#loft/story')
  await button(p, 'Take the card').click()
  await button(p, 'Follow Thingy').click()
  // Nothing moves on by itself here.
  await p.waitForTimeout(6500)
  await p.getByRole('heading', { name: 'Sainik School Amaravathinagar' }).waitFor()
  for (let i = 0; i < 4; i++) await button(p, 'Keep walking').click()
  await button(p, 'Tap the card').click()
  await ready(p)
  await button(p, 'Next: Desk lamp').waitFor()

  p = await open(browser, {
    fresh: true,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await p.goto(base + '#loft')
  await button(p, 'Take the card').tap()
  await button(p, 'Follow Thingy').tap()
  await p.getByRole('heading', { name: 'Sainik School Amaravathinagar' }).waitFor()
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0)
  await button(p, 'Skip intro').tap()
  await ready(p)
}

async function walk(browser) {
  let p = await open(browser)
  await enter(p)
  const start = await saved(p)
  assert.deepEqual(start.spot, { x: -0.6, y: 0, z: 2.9 })
  await p.keyboard.down('KeyW')
  await until(p, 's.spot.z < a', start.spot.z - 1)
  await p.keyboard.up('KeyW')

  await p.mouse.move(900, 450)
  await p.mouse.down()
  await p.mouse.move(700, 450, { steps: 8 })
  await p.mouse.up()
  await until(p, 'Math.abs(s.yaw - a) > 0.3', start.yaw)
  assert.equal(await p.getByRole('dialog').count(), 0, 'drag opened a dialog')

  await button(p, 'Menu').click()
  await dialog(p, 'Menu').waitFor()
  await shot(p, 'menu')
  const held = await saved(p)
  await p.keyboard.down('KeyW')
  await p.waitForTimeout(700)
  await p.keyboard.up('KeyW')
  const after = await saved(p)
  assert.deepEqual([after.spot, after.yaw], [held.spot, held.yaw], 'walked while the menu was open')
  await p.keyboard.press('Escape')
  await dialog(p, 'Menu').waitFor({ state: 'detached' })

  p = await open(browser)
  await seed(p, { spot: { x: -5.4, y: 0, z: -3.5 }, yaw: Math.PI })
  await enter(p)
  await p.keyboard.down('KeyW')
  await until(p, 's.spot.y === 2.9')
  await p.keyboard.up('KeyW')
  await shot(p, 'upstairs')
  const top = await saved(p)
  await p.reload()
  await ready(p)
  const restored = await saved(p)
  assert.deepEqual([restored.spot, restored.yaw], [top.spot, top.yaw], 'reload lost the position')

  for (const bad of ['{bad', { spot: { x: 99, y: 0, z: 99 }, yaw: 2 }]) {
    p = await open(browser)
    await seed(p, bad)
    await enter(p)
    const s = await saved(p)
    assert.deepEqual([s.spot, s.yaw], [{ x: -0.6, y: 0, z: 2.9 }, 0], JSON.stringify(bad))
  }

  // Last, so a failure here does not hide the checks above.
  await p.keyboard.press('Escape')
  await frames(p)
  assert.equal(await dialog(p, 'Menu').count(), 1, 'Escape did not leave the menu open')
  await p.keyboard.press('Escape')
  await dialog(p, 'Menu').waitFor({ state: 'detached' })
}

const objects = [
  'Desk lamp',
  'Journal',
  'Monitor',
  'Window',
  'Desk drawer',
  'Desk clock',
  'Student ID',
  'Smartphone',
  'Medal',
  'Bookshelf',
  'Door',
]
const extras = ['Thingy', 'Cyberdeck', 'Coffee machine', 'Lucky cat', 'Basketball', 'Car shelf']
/** The loft's own objects: petting the cat, coffee, the cyberdeck and the finds they leave behind. */
async function fun(browser) {
  const p = await open(browser)
  await seed(p, { ...desk, found: ['nonsense'] })
  await enter(p)
  const look = async (name) => {
    await button(p, 'Explore objects').click()
    await dialog(p, 'Explore objects').getByRole('option', { name, exact: true }).click()
    await dialog(p, name).locator('.page').waitFor()
  }
  const leave = async (name) => {
    await shot(p, 'extra-' + name.toLowerCase().replaceAll(' ', '-'))
    await button(p, 'Back to room').click()
    await dialog(p, name).waitFor({ state: 'detached' })
  }
  const before = (await saved(p)).spot
  for (const [name, action, reply] of [
    ['Thingy', 'Pet Thingy', /purrs/],
    ['Coffee machine', 'Brew a coffee', /Fresh coffee/],
    ['Lucky cat', 'Wave back', /waves faster/],
    ['Basketball', 'Spin it', /Round and round/],
    ['Basketball', 'Dribble', /neighbours downstairs/],
  ]) {
    await look(name)
    await button(p, action).click()
    await p.getByText(reply).waitFor()
    await leave(name)
  }
  // The cup comes off the machine, by its button or by clicking it, and is emptied in three sips.
  await look('Coffee machine')
  await button(p, 'Take the cup').click()
  await p.getByText('Hot. The handle').waitFor()
  await p.waitForTimeout(1100)
  await shot(p, 'extra-cup-held')
  await button(p, 'Take a sip').click()
  await p.waitForTimeout(1100)
  await shot(p, 'extra-cup-sip')
  await p.getByText('Stronger than it looks').waitFor()
  // Put down half way, it is still there and can be taken by clicking it.
  await button(p, 'Put it down').click()
  await p.getByText('Still warm').waitFor()
  await p.waitForTimeout(1200)
  await shot(p, 'extra-cup-back')
  const [w, h] = [p.viewportSize().width, p.viewportSize().height]
  for (let x = 0.2; x < 0.5 && !(await button(p, 'Take a sip').count()); x += 0.04)
    for (let y = 0.4; y < 0.85 && !(await button(p, 'Take a sip').count()); y += 0.07) {
      await p.mouse.click(w * x, h * y)
      // A second click on a held cup drinks from it, so the page gets time to answer the first.
      await p.waitForTimeout(150)
    }
  for (const words of ['One sip left', 'All gone']) {
    await button(p, 'Take a sip').click()
    await p.getByText(words).waitFor()
  }
  await button(p, 'Put it back').click()
  await button(p, 'Brew a coffee').waitFor()
  await leave('Coffee machine')
  // Picking a car takes it off the shelf, and a drag beside the card turns it instead of closing anything.
  await look('Car shelf')
  const supra = p.getByRole('button', { name: /^Toyota Supra/ })
  await supra.click()
  await p.getByRole('heading', { name: 'Toyota Supra' }).waitFor()
  assert.equal(await supra.getAttribute('aria-pressed'), 'true')
  await p.waitForTimeout(1200)
  const held = () => p.screenshot({ clip: { x: 100, y: 200, width: 600, height: 500 } })
  const first = await held()
  await p.mouse.move(300, 500)
  await p.mouse.down()
  await p.mouse.move(520, 480, { steps: 6 })
  await p.mouse.up()
  await p.waitForTimeout(400)
  await shot(p, 'extra-supra-turned')
  // Dragging and double clicking in the loft never picks up words.
  await p.locator('.page h2').dblclick()
  const words = (await p.locator('.page h2').boundingBox()) ?? assert.fail('no title')
  await p.mouse.move(words.x + 2, words.y + 4)
  await p.mouse.down()
  await p.mouse.move(words.x + 160, words.y + 60, { steps: 6 })
  await p.mouse.up()
  assert.equal(await p.evaluate(() => String(getSelection())), '', 'text was selected')
  assert.notDeepEqual(await held(), first, 'the car did not turn')
  await dialog(p, 'Car shelf').waitFor()
  await leave('Car shelf')
  await look('Desk lamp')
  const dimmer = p.getByRole('slider', { name: 'Brightness' })
  await dimmer.fill('0.3')
  await shot(p, 'lamp-dimmed')
  await button(p, 'Turn off').click()
  assert.equal(await dimmer.isDisabled(), true)
  await button(p, 'Turn on').click()
  await leave('Desk lamp')
  // The list can be searched and used from the keyboard alone.
  await p.keyboard.press('Control+KeyK')
  await p.keyboard.type('car shelf')
  await p.getByRole('option', { name: 'Car shelf', exact: true }).waitFor()
  assert.equal(await p.getByRole('option').count(), 1)
  await p.keyboard.press('Enter')
  await dialog(p, 'Car shelf').locator('.page').waitFor()
  await leave('Car shelf')
  await look('Cyberdeck')
  const log = p.getByRole('log')
  await button(p, 'projects').click()
  await log.getByText(/MoosicH/).waitFor()
  const type = async (text) => {
    await p.getByLabel('Command').fill(text)
    await p.keyboard.press('Enter')
  }
  await type('<b>constructor</b>')
  await log.getByText(/not found/).waitFor()
  await type('constructor')
  await type('thingy')
  await log.getByText(/Admin of this loft/).waitFor()
  for (const word of ['sus', '67', 'ufo']) await type(word)
  await log.getByText('Check behind the coffee bar.').waitFor()
  await leave('Cyberdeck')
  const s = await saved(p)
  assert.deepEqual(s.found.sort(), ['brew', 'pet', 'six', 'sus', 'ufo', 'wave', 'whisper'])
  assert.deepEqual(s.spot, before, 'an extra moved the walker')
  await p.reload()
  await ready(p)
  await button(p, 'Menu').click()
  await p.getByText('Little discoveries · 7 / 7').waitFor()
  await shot(p, 'discoveries')
}
async function content(browser) {
  async function visit(p, name, file) {
    const before = (await saved(p)).spot
    await button(p, 'Explore objects').click()
    await dialog(p, 'Explore objects').getByRole('option', { name, exact: true }).click()
    const page = dialog(p, name).locator('.page')
    await page.waitFor()
    await shot(p, file)
    // The middle of the left side belongs to the object.
    assert.ok((await page.boundingBox()).x > 720, name + ' is covered by its card')
    await button(p, 'Back to room').click()
    await dialog(p, name).waitFor({ state: 'detached' })
    assert.deepEqual((await saved(p)).spot, before, name + ' moved the walker')
  }
  const slug = (name) => 'object-' + name.toLowerCase().replaceAll(' ', '-')
  let p = await open(browser, { reducedMotion: 'reduce' })
  await seed(p, desk)
  await enter(p)
  await button(p, 'Explore objects').click()
  assert.equal(
    await dialog(p, 'Explore objects').getByRole('option').count(),
    objects.length + extras.length,
  )
  await button(p, 'Close').click()
  for (const name of objects) await visit(p, name, slug(name))
  p = await open(browser, { reducedMotion: 'no-preference' })
  await seed(p, desk)
  await enter(p)
  await visit(p, 'Journal', 'object-journal-motion')
}

async function story(browser) {
  const p = await open(browser)
  await enter(p, '#loft/story')
  const tour = ['Desk lamp', 'Journal', 'Monitor', 'Window']
  for (const [i, name] of tour.entries()) {
    await button(p, 'Next: ' + name).click()
    await dialog(p, name).locator('.page').waitFor()
    await button(p, i === tour.length - 1 ? 'Finish story' : 'Continue').click()
  }
  await dialog(p, 'Story complete').waitFor()
  await shot(p, 'story-complete')
  await link(p, 'Keep exploring').click()
  await link(p, 'Story mode').waitFor()
  assert.equal(new URL(p.url()).hash, '#loft')
  const seen = () => p.evaluate(() => JSON.parse(localStorage.getItem('0217-room-v1')).seen)
  const all = ['firstLight', 'introduction', 'work', 'horizon']
  assert.deepEqual((await seen()).sort(), [...all].sort())
  await p.goto(original)
  await button(p, 'Enter my room').click()
  await button(p, 'View ending').waitFor()
  assert.equal((await seen()).length, 4, '?v1 changed the progress')

  const half = await open(browser)
  await enter(half, '#loft/story')
  await button(half, 'Next: Desk lamp').click()
  await dialog(half, 'Desk lamp').locator('.page').waitFor()
  await button(half, 'Continue').click()
  await button(half, 'Next: Journal').waitFor()
  await link(half, 'Exit story').click()
  await link(half, 'Story mode').waitFor()
  assert.equal(new URL(half.url()).hash, '#loft')
  assert.equal(await half.getByRole('button', { name: /^Next:/ }).count(), 0)
}

async function exits(browser) {
  // Leaving by a link keeps the position, without the help of a pagehide event.
  const p = await open(browser)
  await enter(p)
  await p.keyboard.down('KeyW')
  await until(p, 's.spot.z < 2', 0)
  await p.keyboard.up('KeyW')
  await p.evaluate((k) => localStorage.removeItem(k), key)
  await link(p, 'Title').click()
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k))?.spot.z < 2, key)

  // Returning from a direct portfolio link restores the title and never requests the original room.
  const q = await open(browser)
  const rooms = []
  q.on('request', (r) => /\/Room[.-]/.test(r.url()) && rooms.push(r.url()))
  await q.goto(base + '#portfolio/projects')
  await link(q, '← Return to room').click()
  await q.getByRole('link', { name: /^Walk around the loft/ }).waitFor()
  await q.waitForLoadState('networkidle')
  await q.waitForTimeout(300)
  assert.deepEqual(rooms, [], 'the original room was requested')
  assert(!(await q.title()).startsWith('Projects'), 'stale title')

  // Finishing the story with the mouse captured must hand it back to the ending dialog.
  const r = await open(browser)
  await seed(r, { spot: { x: -1, y: 0, z: -2.5 }, yaw: 0 })
  await r.addInitScript(() =>
    localStorage.setItem('0217-room-v1', '{"seen":["firstLight","introduction","work"]}'),
  )
  await enter(r, '#loft/story')
  await button(r, 'Inspect Window E').waitFor()
  await r.mouse.click(1300, 600)
  await r.waitForFunction(() => !!document.pointerLockElement)
  await r.keyboard.press('KeyE')
  await button(r, 'Finish story').click()
  await dialog(r, 'Story complete').waitFor()
  await r.waitForTimeout(300)
  assert.equal(await r.evaluate(() => !!document.pointerLockElement), false, 'mouse still captured')
}

async function mobile(browser) {
  const p = await open(browser, {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await seed(p, desk)
  await enter(p)
  const cdp = await p.context().newCDPSession(p)
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const swipe = async (from, to) => {
    await touch('touchStart', from)
    for (let i = 1; i <= 6; i++)
      await touch('touchMove', {
        x: from.x + ((to.x - from.x) * i) / 6,
        y: from.y + ((to.y - from.y) * i) / 6,
      })
    await touch('touchEnd')
  }
  const inspect = p.getByRole('button', { name: /^Inspect / })
  // The desk objects sit below eye level, so look down if nothing is aimed at yet.
  for (let i = 0; i < 6 && !(await inspect.isVisible()); i++) {
    await swipe({ x: 300, y: 420 }, { x: 300, y: 380 })
    await p.waitForTimeout(150)
  }
  await shot(p, 'mobile-desk')
  await inspect.tap()
  await p.getByRole('dialog').locator('.page').waitFor()
  await shot(p, 'mobile-inspect')
  await button(p, 'Back to room').tap()
  await p.getByRole('dialog').waitFor({ state: 'detached' })
  // Touches are ignored until the camera is back with the walker, which is when aiming resumes.
  await inspect.waitFor()

  const stick = p.locator('.stick')
  await stick.waitFor()
  const box = await stick.boundingBox()
  const a = { id: 0, x: box.x + box.width / 2, y: box.y + box.height / 2 }
  const down = { ...a, y: a.y + 44 }
  const b = { id: 1, x: 330, y: 300 }
  assert.equal(
    await p.evaluate(([x, y]) => document.elementFromPoint(x, y).tagName, [b.x, b.y]),
    'CANVAS',
  )
  const before = await saved(p)
  await touch('touchStart', a)
  await touch('touchMove', down)
  await touch('touchStart', down, b)
  for (let x = 310; x >= 190; x -= 20) await touch('touchMove', down, { ...b, x })
  await p.waitForTimeout(1000)
  const during = await saved(p)
  await touch('touchEnd')
  assert.ok(
    Math.hypot(during.spot.x - before.spot.x, during.spot.z - before.spot.z) > 0.3,
    'stick did not move: ' + JSON.stringify([before.spot, during.spot]),
  )
  assert.ok(Math.abs(during.yaw - before.yaw) > 0.2, 'second finger did not turn the view')

  const failures = []
  for (const [width, height] of [
    [390, 844],
    [390, 664],
    [844, 390],
  ]) {
    await p.setViewportSize({ width, height })
    await frames(p)
    await shot(p, `mobile-${width}x${height}`)
    const layout = await p.evaluate(() => {
      const boxes = ['.loft header', '.loft footer', '.stick'].map((s) => {
        const r = document.querySelector(s).getBoundingClientRect()
        return { s, left: r.left, right: r.right, top: r.top, bottom: r.bottom }
      })
      return { overflow: document.documentElement.scrollWidth - innerWidth, boxes }
    })
    if (layout.overflow > 0) failures.push(`${width}x${height} overflows by ${layout.overflow}px`)
    for (const [i, m] of layout.boxes.entries())
      for (const n of layout.boxes.slice(i + 1))
        if (m.left < n.right && n.left < m.right && m.top < n.bottom && n.top < m.bottom)
          failures.push(`${width}x${height} ${JSON.stringify(m)} overlaps ${JSON.stringify(n)}`)
  }
  assert.deepEqual(failures, [])
}

async function fallback(browser) {
  const trouble = async (p) => {
    await p.getByText('The loft couldn’t open.').waitFor()
    await link(p, 'Professional portfolio').waitFor()
  }
  const blind = await launch(['--disable-webgl'])
  try {
    const p = await open(blind)
    await p.goto(base + '#loft')
    await trouble(p)
    await shot(p, 'no-webgl')
    // A first visit gives up on the intro too, instead of waiting on it.
    const q = await open(blind, { fresh: true })
    await q.goto(base + '#loft')
    await trouble(q)
  } finally {
    await blind.close()
  }

  let p = await open(browser)
  await enter(p)
  await p.evaluate(() =>
    document
      .querySelector('.scene canvas')
      .getContext('webgl2')
      .getExtension('WEBGL_lose_context')
      .loseContext(),
  )
  await trouble(p)
  await shot(p, 'context-lost')

  p = await open(browser, { reducedMotion: 'reduce' })
  await p.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError')
      },
    }),
  )
  await p.goto(base + '#loft')
  await button(p, 'Skip intro').click()
  await ready(p)
  await button(p, 'Explore objects').click()
  await p.getByRole('option', { name: 'Journal', exact: true }).click()
  await dialog(p, 'Journal').locator('.page').waitFor()
  await button(p, 'Back to room').click()
  await shot(p, 'blocked-storage')
  await button(p, 'Menu').click()
  await link(p, 'Replay the intro').click()
  await button(p, 'Skip intro').click()
  await ready(p)

  p = await open(browser)
  await p.addInitScript(() => {
    window.refused = 0
    HTMLCanvasElement.prototype.requestPointerLock = () => {
      window.refused++
      return Promise.reject(new DOMException('refused', 'NotSupportedError'))
    }
  })
  await enter(p)
  // The ceiling holds nothing to inspect, so this click asks for pointer lock.
  await p.mouse.click(720, 120)
  await p.waitForFunction(() => window.refused > 0)
  const yaw = (await saved(p)).yaw
  await p.mouse.move(900, 450)
  await p.mouse.down()
  await p.mouse.move(700, 450, { steps: 8 })
  await p.mouse.up()
  await until(p, 's.yaw !== a', yaw)
}

const groups = { entry, intro, walk, content, fun, story, exits, mobile, fallback }
const chosen = process.argv[2] ? [process.argv[2]] : Object.keys(groups)
for (const name of chosen) {
  assert.ok(groups[name], 'Unknown group ' + name)
  errors.length = 0
  const browser = await launch()
  try {
    await groups[name](browser)
    assert.deepEqual(errors, [], 'browser errors')
    console.log('PASS ' + name)
  } catch (e) {
    process.exitCode = 1
    console.log('FAIL ' + name + '\n' + e.message)
    if (errors.length) console.log(errors)
  } finally {
    await browser.close()
  }
}
