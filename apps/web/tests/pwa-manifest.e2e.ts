import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  APP_ICON_VARIANTS, ICON_OUTPUT_DIRECTORY, MASKABLE_ARTWORK_SCALE, TILE_SOURCE,
  maskableDocument, roundedDocument, tileDocument,
} from '../scripts/render-app-icons.ts'
import { pngSize } from './png-size.ts'

const DIST_ROOT = fileURLToPath(new URL('../dist', import.meta.url))

describe('Raylox web install metadata', () => {
  it('ships install metadata with the built web application', async () => {
    const index = await readFile(join(DIST_ROOT, 'index.html'), 'utf8')
    expect(index).toContain('<meta name="viewport" content="width=device-width, initial-scale=1" />')
    expect(index).toContain('<link rel="manifest" href="./manifest.webmanifest" />')
    expect(index).toContain('<link rel="apple-touch-icon" href="./apple-touch-icon.png" />')
    expect(index).toContain('<meta name="mobile-web-app-capable" content="yes" />')
    expect(index).toContain('<meta name="apple-mobile-web-app-title" content="Raylox" />')

    const manifest: unknown = JSON.parse(await readFile(join(DIST_ROOT, 'manifest.webmanifest'), 'utf8'))
    expect(manifest).toEqual({
      name: 'Raylox Harness',
      short_name: 'Raylox',
      start_url: './',
      scope: './',
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: '#ffffff',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    })
  })

  it('ships Raylox artwork at every declared icon edge', async () => {
    for (const variant of APP_ICON_VARIANTS) {
      const png = await readFile(join(DIST_ROOT, variant.file))
      expect(pngSize(png), variant.file).toEqual([variant.size, variant.size])
      expect(png.equals(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file))), variant.file).toBe(true)
    }
  })

  it('keeps the transparent logo for generic icons and uses opaque brand tiles for masked ones', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    expect(roundedDocument(source)).toBe(source.trim())
    expect(tileDocument(source)).toContain('<rect width="1024" height="1024" fill="#161517"/>')
    expect(maskableDocument(source)).toContain(`scale(${String(MASKABLE_ARTWORK_SCALE)})`)
  })

  it('ships matching Raylox favicons for both document color schemes', async () => {
    const index = await readFile(join(DIST_ROOT, 'index.html'), 'utf8')
    expect(index).toContain('<link rel="icon" type="image/svg+xml" href="./favicon-dark.svg" media="(prefers-color-scheme: dark)" />')
    expect(index).toContain('<link rel="icon" type="image/svg+xml" href="./favicon.svg" media="(prefers-color-scheme: light)" />')
    const light = await readFile(join(DIST_ROOT, 'favicon.svg'), 'utf8')
    const dark = await readFile(join(DIST_ROOT, 'favicon-dark.svg'), 'utf8')
    expect(light).toContain('<title>Raylox Harness</title>')
    expect(light).toContain('data:image/png;base64,')
    expect(dark).toBe(light)
  })
})
