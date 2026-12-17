#!/usr/bin/env node
// Render the NSIS welcome artwork and uninstaller sidebar from the Raylox icon
// and the bundled Montserrat font. Run from the repository root:
//
//   node branding/generate-installer-brand.mjs
//
// Chromium is only used as the rasterizer so the installer wordmark matches the
// desktop welcome SVG (same font, spacing and graphite/alabaster palette).

import { mkdir, readFile, readdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const assets = join(root, 'apps', 'desktop', 'installer', 'assets')
const requireFromWeb = createRequire(join(root, 'apps', 'web', 'package.json'))
const { chromium } = requireFromWeb('playwright')

const montserrat = (await readFile(join(root, 'packages', 'client', 'ui-theme', 'src', 'styles', 'montserrat-medium.woff2'))).toString('base64')
const emblem = (await readFile(join(root, 'apps', 'desktop', 'resources', 'icon.png'))).toString('base64')

const palette = {
  light: {
    ink: '#211f1c',
    pillFill: '#2c2925',
    pillStroke: '#2c2925',
    pillInk: '#ffffff',
    ring: 'rgba(33, 31, 28, 0.14)',
    shadow: 'drop-shadow(0 7px 14px rgba(26, 22, 18, 0.20))',
  },
  dark: {
    ink: '#ece8e1',
    pillFill: 'rgba(236, 232, 225, 0.10)',
    pillStroke: 'rgba(236, 232, 225, 0.26)',
    pillInk: '#ece8e1',
    ring: 'rgba(236, 232, 225, 0.26)',
    shadow: 'drop-shadow(0 7px 14px rgba(0, 0, 0, 0.38))',
  },
}

const fontFace = `
  @font-face {
    font-family: 'Montserrat';
    src: url(data:font/woff2;base64,${montserrat}) format('woff2');
    font-weight: 500;
    font-style: normal;
  }
`

function brandHtml(theme) {
  const c = palette[theme]
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${fontFace}
    html, body { margin: 0; width: 600px; height: 196px; background: transparent; overflow: hidden; }
    body { display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .mark { width: 118px; height: 118px; display: block; border-radius: 27px; filter: ${c.shadow}; }
    .wordmark { display: flex; align-items: center; gap: 10px; margin-top: 9px; height: 33px; }
    .name { font-family: Montserrat, 'Segoe UI', Arial, sans-serif; font-weight: 600; font-size: 30px; line-height: 33px; letter-spacing: -0.8px; color: ${c.ink}; }
    .pill { box-sizing: border-box; display: inline-flex; align-items: center; height: 27px; padding: 0 10px 0 11px; border-radius: 5px; border: 1px solid ${c.pillStroke}; background: ${c.pillFill}; color: ${c.pillInk}; font-family: Montserrat, 'Segoe UI', Arial, sans-serif; font-weight: 600; font-size: 13.5px; line-height: 1; letter-spacing: 1.55px; }
  </style></head><body>
    <div class="markwrap"><img class="mark" src="data:image/png;base64,${emblem}" alt=""></div>
    <div class="wordmark"><span class="name">Raylox</span><span class="pill">HARNESS</span></div>
  </body></html>`
}

function sidebarHtml() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html, body { margin: 0; width: 164px; height: 314px; overflow: hidden; }
    body { display: flex; align-items: center; justify-content: center; background: linear-gradient(160deg, #faf9f6 0%, #f0eee9 55%, #e5e1da 100%); }
    .mark { width: 118px; height: 118px; display: block; border-radius: 27px; filter: drop-shadow(0 12px 22px rgba(28, 24, 20, 0.22)) drop-shadow(0 2px 4px rgba(28, 24, 20, 0.17)); }
  </style></head><body><img class="mark" src="data:image/png;base64,${emblem}" alt=""></body></html>`
}

async function chromiumExecutable() {
  if (process.env.RAYLOX_RENDER_CHROMIUM) return process.env.RAYLOX_RENDER_CHROMIUM
  const base = join(process.env.LOCALAPPDATA, 'ms-playwright')
  const entries = (await readdir(base)).filter(name => name.startsWith('chromium_headless_shell-')).sort().reverse()
  for (const entry of entries) {
    const candidate = join(base, entry, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe')
    try { await readdir(dirname(candidate)); return candidate } catch {}
  }
  return undefined
}

const browser = await chromium.launch({ headless: true, executablePath: await chromiumExecutable() })
try {
  await mkdir(assets, { recursive: true })
  for (const theme of ['light', 'dark']) {
    for (const [scale, suffix] of [[1, ''], [2, '-2x']]) {
      const page = await browser.newPage({ viewport: { width: 600, height: 196 }, deviceScaleFactor: scale })
      await page.setContent(brandHtml(theme))
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: join(assets, `brand${theme === 'dark' ? '-dark' : ''}${suffix}.png`), omitBackground: true })
      await page.close()
    }
  }
  const page = await browser.newPage({ viewport: { width: 164, height: 314 }, deviceScaleFactor: 1 })
  await page.setContent(sidebarHtml())
  await page.screenshot({ path: join(assets, 'uninstaller-sidebar.png') })
  await page.close()
} finally {
  await browser.close()
}

console.log('Generated Raylox installer brand artwork.')
