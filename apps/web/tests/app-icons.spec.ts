/** Committed install icon dimensions and the generator's SVG crop and safe-zone scale. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  APP_ICON_VARIANTS, ICON_OUTPUT_DIRECTORY, MASKABLE_ARTWORK_SCALE, TILE_SOURCE,
  maskableDocument, roundedDocument, tileDocument,
} from '../scripts/render-app-icons.ts'
import { pngSize } from './png-size.ts'

describe('web install icons', () => {
  it('ships every declared variant at its declared edge', async () => {
    for (const variant of APP_ICON_VARIANTS) {
      expect(pngSize(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file))))
        .toEqual([variant.size, variant.size])
    }
  })

  it('crops the tile inset and scales only the maskable artwork', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const tile = tileDocument(source)
    const maskable = maskableDocument(source)
    expect(tile).toContain('viewBox="40 32 1024 1024"')
    expect(tile).not.toContain('<g id="install-tile">')
    expect(tile).not.toContain(`scale(${MASKABLE_ARTWORK_SCALE})`)
    expect(tile).toContain('<g id="install-mark">')
    expect(tile).toContain(source.match(/<path\b[^>]*>/u)![0])
    expect(tile).toContain(source.match(/<defs>[\s\S]*<\/defs>/u)![0])
    expect(maskable).toContain(`transform="translate(552 544) scale(${MASKABLE_ARTWORK_SCALE}) translate(-552 -544)"`)
  })

  it('rounds the full tile with the macOS corner geometry and unscaled artwork', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const rounded = roundedDocument(source)
    const macos = await readFile(new URL('../../desktop/resources/icon-macos.svg', import.meta.url), 'utf8')
    expect(rounded).toContain('viewBox="40 32 1024 1024"')
    expect(rounded).toContain('<g clip-path="url(#install-tile-clip)">')
    expect(rounded).toContain('<clipPath id="install-tile-clip"><rect x="40" y="32" width="1024" height="1024" rx="230"/></clipPath>')
    expect(rounded).not.toContain('<g id="install-tile">')
    expect(rounded).not.toContain(`scale(${MASKABLE_ARTWORK_SCALE})`)
    expect(rounded).toContain(source.match(/<path\b[^>]*>/u)![0])
    expect(rounded).toContain('<g id="install-mark">')
    const corner = rounded.match(/<clipPath\b[^>]*><rect\b[^>]*\brx="([^"]+)"/u)![1]
    const macRadius = macos.match(/<rect width="64" height="64" rx="([^"]+)"/u)?.[1]
    expect(Number(macRadius) / 64).toBe(Number(corner) / 1024)
  })

  it('clips the tile when another group precedes it', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const precedingGroup = '<g><rect width="1" height="1"/></g>'
    const rounded = roundedDocument(source.replace(
      '<g id="install-tile">',
      `${precedingGroup}<g id="install-tile">`,
    ))
    expect(rounded).toContain(`${precedingGroup}<g clip-path="url(#install-tile-clip)">`)
  })

  it('preserves attributes on the source definitions', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    expect(roundedDocument(source.replace('<defs>', '<defs id="tile-definitions">')))
      .toContain('<defs id="tile-definitions"><clipPath id="install-tile-clip">')
  })

  it('rejects a source without the definitions needed by the rounded tile', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    expect(() => roundedDocument(source.replace(/<defs>[\s\S]*<\/defs>/u, '')))
      .toThrow(/no definitions element/)
  })

  it('rejects non-PNG bytes and incomplete image headers', () => {
    expect(() => pngSize(Buffer.from('<svg/>'))).toThrow(/PNG IHDR/)
    expect(() => pngSize(Buffer.alloc(33))).toThrow(/PNG IHDR/)
  })

  it('fails loudly on a source without the tile it transforms', () => {
    expect(() => tileDocument('')).toThrow(/no root element/)
    expect(() => tileDocument('<svg></svg>')).toThrow(/no install tile group/)
    expect(() => maskableDocument('<svg><g id="install-tile"></g></svg>'))
      .toThrow(/no artwork group/)
  })
})
