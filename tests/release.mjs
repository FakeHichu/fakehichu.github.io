import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.BROWSER || '/usr/bin/brave-browser',
  args: ['--use-gl=angle', '--use-angle=gl', '--enable-gpu'],
})
const root = process.env.RELEASE_URL || 'http://localhost:4174/test-portfolio/'
const dir = 'review/v1'
await mkdir(dir, { recursive: true })
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ['clipboard-read', 'clipboard-write'],
  reducedMotion: 'reduce',
})
const page = await context.newPage()
page.setDefaultTimeout(12000)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})
page.on('response', (res) => {
  if (res.status() >= 400) errors.push(res.url())
})
const button = (name) => page.getByRole('button', { name, exact: true })
const heading = (name) => page.getByRole('heading', { name, exact: true })
const modal = () => page.getByRole('dialog')
const shot = async (name) => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 })
  console.log(name)
}
try {
  await page.goto(root)
  await button('Explore objects').waitFor()
  await shot('01-opening')
  const hide = await page.addStyleTag({
    content: 'main.entry>header, main.entry>footer, #cue {visibility:hidden!important}',
  })
  await shot('02-clean-room')
  await hide.evaluate((node) => node.remove())
  await button('Contents').click()
  await shot('04-contents')
  for (const [label, file] of [
    ['About me', '03-about'],
    ['Technical skills', '10-skills'],
    ['Education', '11-education'],
    ['Leadership & honours', '12-honours'],
    ['Coursework'],
    ['Behind the room'],
    ['Resume', '13-resume'],
    ['Contact', '14-contact'],
  ]) {
    await modal().getByRole('button', { name: label, exact: true }).click()
    await heading(label).waitFor()
    if (file) await shot(file)
    if (label === 'Resume') {
      const downloadPromise = page.waitForEvent('download')
      await page.getByRole('link', { name: 'Download PDF' }).click()
      const download = await downloadPromise
      assert.equal(download.suggestedFilename(), 'Hidhesh_A_Pillai_Resume.pdf')
      assert.equal((await readFile(await download.path())).subarray(0, 4).toString(), '%PDF')
      const fileUrl = await page
        .getByRole('link', { name: 'View PDF', exact: false })
        .getAttribute('href')
      assert((await page.request.get(new URL(fileUrl, page.url()).href)).ok())
      await page.getByRole('link', { name: 'Print resume' }).click()
      await page.evaluate(() => {
        window.print = () => {
          document.body.dataset.printed = 'yes'
        }
      })
      await button('Print / save as PDF').click()
      assert.equal(await page.locator('body').getAttribute('data-printed'), 'yes')
      await page.goto(root)
      await button('Explore objects').waitFor()
      await button('Contents').click()
      continue
    }
    if (label === 'Contact') {
      await button('Copy email').click()
      await page.getByText('Email copied.').waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'hichu6499@gmail.com')
      assert.equal(
        await page.getByRole('link', { name: 'Write an email', exact: false }).getAttribute('href'),
        'mailto:hichu6499@gmail.com',
      )
      assert.equal(
        await modal().getByRole('link', { name: 'GitHub', exact: false }).getAttribute('href'),
        'https://github.com/FakeHichu',
      )
    }
    await modal().getByRole('button', { name: '← Contents', exact: true }).click()
  }
  await page.keyboard.press('Escape')
  assert(await button('Contents').evaluate((el) => el === document.activeElement))
  await button('Enter my room').click()
  await button('Explore objects').click()
  await modal().getByRole('button', { name: 'Monitor', exact: true }).click()
  await heading('Projects').waitFor()
  await shot('05-project-browser')
  for (const [name, file] of [
    ['MoosicH', '06-moosich'],
    ['Willowmere', '07-willowmere'],
    ['Memora', '08-memora'],
    ['Defensive Network Honeypot', '09-honeypot'],
    ['02:17 AM', '17-behind'],
  ]) {
    await page.getByRole('button', { name: new RegExp('^' + name) }).click()
    await heading(name).waitFor()
    await page.getByText('Technical highlights', { exact: true }).click()
    await shot(file)
    await button('← All projects').click()
  }
  await page.keyboard.press('Escape')
  for (const [item, label] of [
    ['Student ID', 'About me'],
    ['Smartphone', 'Contact'],
    ['Medal', 'Leadership & honours'],
    ['Bookshelf', 'Technical skills'],
    ['Door', 'Good night'],
  ]) {
    await button('Explore objects').click()
    await modal().getByRole('button', { name: item, exact: true }).click()
    await heading(label).waitFor()
    await page.keyboard.press('Escape')
  }
  await page.goto(root + '#portfolio/about')
  await heading('About me').waitFor()
  await shot('15-portfolio')
  await page.reload()
  await heading('About me').waitFor()
  assert.equal(await page.locator('canvas').count(), 0)
  await page.getByRole('link', { name: 'Return to room', exact: false }).click()
  await button('Explore objects').waitFor()
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const loads = []
  mobile.on('request', (r) => loads.push(r.url()))
  await mobile.goto(root)
  await mobile.getByRole('link', { name: 'View portfolio', exact: false }).click()
  await mobile.getByRole('heading', { name: 'About me' }).waitFor()
  assert(!loads.some((url) => /\/Room-.*\.js/.test(url)))
  assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
  await mobile.screenshot({ path: dir + '/16-mobile.jpg', quality: 92 })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
