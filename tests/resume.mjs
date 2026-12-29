import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.BROWSER || '/usr/bin/brave-browser',
})
try {
  const page = await browser.newPage()
  await page.goto('http://localhost:5173/#resume-print')
  await page.getByRole('heading', { name: 'Hidhesh A Pillai', exact: true }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({ path: 'public/Hidhesh_A_Pillai_Resume.pdf', preferCSSPageSize: true })
} finally {
  await browser.close()
}
