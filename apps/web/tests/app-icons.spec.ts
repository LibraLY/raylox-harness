/** Committed install icon dimensions and the Raylox icon generator's transformations. */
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

  it('keeps transparent rounded corners on the generic install tile', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const rounded = roundedDocument(source)
    expect(rounded).toBe(source.trim())
    expect(rounded).toContain('<image width="1024" height="1024"')
    expect(rounded).not.toContain('<rect width="1024" height="1024" fill="#161517"/>')
  })

  it('places an opaque graphite background behind the tile and Apple icons', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const tile = tileDocument(source)
    expect(tile).toContain('<rect width="1024" height="1024" fill="#161517"/><g id="tray-glyph">')
    expect(tile).toContain('<image width="1024" height="1024"')
    expect(tile).not.toContain(`scale(${String(MASKABLE_ARTWORK_SCALE)})`)
  })

  it('scales only the maskable artwork into the safe zone over the opaque tile', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const maskable = maskableDocument(source)
    expect(maskable).toContain('<rect width="1024" height="1024" fill="#161517"/>')
    expect(maskable).toContain(
      `<g id="tray-glyph" transform="translate(512 512) scale(${String(MASKABLE_ARTWORK_SCALE)}) translate(-512 -512)">`,
    )
  })

  it('rejects non-PNG bytes and incomplete image headers', () => {
    expect(() => pngSize(Buffer.from('<svg/>'))).toThrow(/PNG IHDR/)
    expect(() => pngSize(Buffer.alloc(33))).toThrow(/PNG IHDR/)
  })

  it('fails loudly on a source without the root and artwork it transforms', () => {
    expect(() => tileDocument('')).toThrow(/no root element/)
    expect(() => tileDocument('<svg></svg>')).toThrow(/no artwork group/)
    expect(() => roundedDocument('<div><g id="tray-glyph"></g></div>')).toThrow(/no root element/)
    expect(() => maskableDocument('<svg xmlns="http://www.w3.org/2000/svg"></svg>')).toThrow(/no artwork group/)
  })
})
