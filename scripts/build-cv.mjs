// Builds the downloadable CV (public/cv/Reach-Santizo-CV.pdf) from the `cv` data in src/data/profile.js.
// Run with `npm run cv`. It renders an A4 HTML page and prints it to PDF with headless Chrome (or Edge).
// Set CHROME_PATH if your browser is installed somewhere else.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { profile } from '../src/data/profile.js'

const root = resolve(import.meta.dirname, '..')
const cv = profile.cv
const out = join(root, 'public', cv.pdf)

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const photo = `data:image/jpeg;base64,${readFileSync(join(root, 'public', cv.photo)).toString('base64')}`

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Inter, 'Segoe UI', Arial, sans-serif; color: #222; font-size: 10.5pt; line-height: 1.45; }
  /* Exactly one A4 page */
  .page { display: grid; grid-template-columns: 70mm 1fr; height: 297mm; overflow: hidden; }
  aside { background: #5c1218; color: #f6e9e6; padding: 11mm 7mm; }
  aside img { display: block; width: 48mm; margin: 0 auto; aspect-ratio: 1 / 1.07; object-fit: cover; border-radius: 6px; border: 3px solid #f3c14b; }
  aside h3 { color: #f3c14b; font-size: 8.6pt; letter-spacing: .14em; text-transform: uppercase; margin: 5.5mm 0 2.5mm; }
  aside p, aside li { font-size: 8.6pt; }
  aside ul { list-style: none; }
  aside li { margin-bottom: 1.3mm; padding-left: 3.5mm; position: relative; }
  aside li::before { content: ''; position: absolute; left: 0; top: 1.6mm; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: #f3c14b; }
  .kv { display: grid; grid-template-columns: 26mm 1fr; gap: .6mm 2mm; font-size: 8.6pt; }
  .kv dt { color: #e6c9c4; } .kv dd { color: #fff; }
  main { padding: 16mm 14mm; }
  h1 { font-size: 24pt; font-weight: 800; color: #5c1218; letter-spacing: -.01em; line-height: 1.1; }
  .title { color: #b0353a; font-weight: 600; margin-top: 2mm; }
  h2 { font-size: 11pt; letter-spacing: .14em; text-transform: uppercase; color: #5c1218; border-bottom: 2px solid #f3c14b; padding-bottom: 1.5mm; margin: 7mm 0 3.5mm; }
  .edu { margin-bottom: 4.5mm; }
  .edu .level { font-size: 8.5pt; font-weight: 700; color: #b0353a; text-transform: uppercase; letter-spacing: .08em; }
  .edu .school { font-weight: 700; }
  .edu .muted { color: #666; font-size: 9.5pt; }
  .objective { text-align: justify; }
</style></head>
<body><div class="page">
  <aside>
    <img src="${photo}" alt="">
    <h3>Contact</h3>
    <ul>
      <li>${esc(cv.contact.address)}</li>
      <li>${esc(cv.contact.phone)}</li>
      <li>${esc(cv.contact.email)}</li>
    </ul>
    <h3>Personal Information</h3>
    <dl class="kv">${cv.personal.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <h3>Technical Skills</h3>
    <ul>${cv.technicalSkills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    <h3>Personal Skills</h3>
    <ul>${cv.personalSkills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  </aside>
  <main>
    <h1>${esc(cv.name)}</h1>
    <p class="title">${esc(cv.title)}</p>
    <h2>Objective</h2>
    <p class="objective">${esc(cv.objective)}</p>
    <h2>Career Goal</h2>
    <p class="objective">${esc(profile.about.careerGoal)}</p>
    <h2>Educational Background</h2>
    ${cv.education
      .map(
        (e) => `<div class="edu"><p class="level">${esc(e.level)}</p><p class="school">${esc(e.school)}</p>
        <p class="muted">${esc(e.address)}</p><p class="muted">${esc(e.years)}</p></div>`,
      )
      .join('')}
    <h2>Work Experience</h2>
    <p>${esc(cv.workExperience)}</p>
  </main>
</div></body></html>`

const browsers = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean)
const browser = browsers.find((p) => existsSync(p))
if (!browser) throw new Error('No Chrome or Edge found. Set CHROME_PATH to your browser executable.')

const dir = mkdtempSync(join(tmpdir(), 'cv-'))
const page = join(dir, 'cv.html')
writeFileSync(page, html)
try {
  execFileSync(browser, [
    '--headless=new',
    '--disable-gpu',
    `--user-data-dir=${join(dir, 'profile')}`,
    '--no-pdf-header-footer',
    '--virtual-time-budget=4000',
    `--print-to-pdf=${out}`,
    pathToFileURL(page).href,
  ])
  // Optional PNG preview of the page (A4 at 96 dpi), e.g. CV_PREVIEW=cv.png npm run cv
  if (process.env.CV_PREVIEW) {
    execFileSync(browser, [
      '--headless=new',
      '--disable-gpu',
      `--user-data-dir=${join(dir, 'profile')}`,
      '--hide-scrollbars',
      '--window-size=794,1123',
      '--virtual-time-budget=4000',
      `--screenshot=${resolve(process.env.CV_PREVIEW)}`,
      pathToFileURL(page).href,
    ])
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
console.log(`CV saved to ${out}`)
