/**
 * Render the install icons of the Web application from the Raylox artwork.
 *
 * The Desktop app's `resources/icon.svg` wraps the supplied rounded-square
 * emblem as an embedded PNG. Its transparent corners already match the
 * generic install tile, so `roundedDocument` keeps the source document as-is.
 * The opaque Apple touch icon and the maskable icon place the artwork on the
 * emblem's graphite background; the maskable variant also scales it into the
 * platform's safe zone. The committed PNGs under `public/` are the output;
 * rerun `pnpm --filter @deepseek-ai/dsh-web-frontend run render:app-icons`
 * after the artwork changes.
 * @module render-app-icons
 */

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Raster artwork wrapper shared with the Desktop application; 1024 units square. */
export const TILE_SOURCE = fileURLToPath(new URL('../../desktop/resources/icon.svg', import.meta.url))

/** Directory the generated PNGs are committed to. */
export const ICON_OUTPUT_DIRECTORY = fileURLToPath(new URL('../public/', import.meta.url))

/** Tile edge in source units; every render density is expressed against it. */
const TILE_EDGE = 1024

/** Fill behind the artwork for opaque launcher icons; the same graphite as the emblem. */
const TILE_BACKGROUND = '#161517'

/** The artwork group embedded by the Raylox desktop icon wrapper. */
const ARTWORK_GROUP = '<g id="tray-glyph">'

/** Density at which the source's own 1:1 scale renders. */
const SOURCE_DENSITY = 72

/** Samples per output pixel along each axis before reduction. */
const RENDER_SCALE = 4

/**
 * Fraction of a maskable icon the artwork keeps. The platform may crop the
 * border outside the inner 80% safe zone; keeping the emblem at 0.82 leaves
 * its metallic R untouched by a circular mask.
 */
export const MASKABLE_ARTWORK_SCALE = 0.82

/** Radius a platform mask is guaranteed to show, as a fraction of the icon edge. */
export const MASKABLE_SAFE_RADIUS_RATIO = 0.4

/** One committed install icon: the manifest or link member it serves and its edge in pixels. */
export interface AppIconVariant {
  /** File name inside `public/`. */
  readonly file: string
  /** Square edge in pixels. */
  readonly size: number
  /** Target rendering: transparent corners, opaque tile, or opaque maskable tile. */
  readonly kind: 'rounded' | 'tile' | 'maskable'
}

/**
 * Install icons the Web application ships. Chrome requires the 192px and 512px
 * raster pair to offer installation. Platforms that apply their own masks
 * receive a separate opaque maskable icon; Safari prefers the linked Apple touch icon.
 */
export const APP_ICON_VARIANTS: readonly AppIconVariant[] = [
  { file: 'icon-192.png', size: 192, kind: 'rounded' },
  { file: 'icon-512.png', size: 512, kind: 'rounded' },
  { file: 'icon-maskable-512.png', size: 512, kind: 'maskable' },
  { file: 'apple-touch-icon.png', size: 180, kind: 'tile' },
]

function sourceRoot(source: string): string {
  const trimmed = source.trim()
  if (!/^<svg\b/u.test(trimmed) || !trimmed.endsWith('</svg>')) {
    throw new Error('app icons: the tile source has no root element')
  }
  if (!trimmed.includes(ARTWORK_GROUP)) {
    throw new Error('app icons: the tile source has no artwork group')
  }
  return trimmed
}

function opaqueTile(source: string): string {
  return sourceRoot(source).replace(
    ARTWORK_GROUP,
    `<rect width="${String(TILE_EDGE)}" height="${String(TILE_EDGE)}" fill="${TILE_BACKGROUND}"/>${ARTWORK_GROUP}`,
  )
}

/**
 * Turn the transparent artwork document into an opaque square tile for launchers
 * that apply their own mask.
 * @param source - complete `icon.svg` document.
 * @returns a document with an opaque graphite background behind the artwork.
 */
export function tileDocument(source: string): string {
  return opaqueTile(source)
}

/**
 * Keep the artwork's transparent rounded corners for unmasked install icons.
 * @param source - complete `icon.svg` document.
 * @returns the source document after checking its required structure.
 */
export function roundedDocument(source: string): string {
  return sourceRoot(source)
}

/**
 * Put the artwork on an opaque graphite square and scale it into the maskable
 * safe zone about the tile center.
 * @param source - complete `icon.svg` document.
 * @returns an opaque document whose artwork survives a circular mask whole.
 */
export function maskableDocument(source: string): string {
  return opaqueTile(source).replace(
    ARTWORK_GROUP,
    `<g id="tray-glyph" transform="translate(512 512) scale(${String(MASKABLE_ARTWORK_SCALE)}) translate(-512 -512)">`,
  )
}

async function renderPng(document: string, size: number): Promise<Buffer> {
  const { default: sharp } = await import('sharp')
  const renderSize = Math.max(TILE_EDGE, size * RENDER_SCALE)
  const raster = await sharp(Buffer.from(document), { density: SOURCE_DENSITY * renderSize / TILE_EDGE })
    .png()
    .toBuffer()
  return sharp(raster)
    .resize(size, size, { kernel: 'lanczos3' })
    .png()
    .toBuffer()
}

function documentForVariant(source: string, kind: AppIconVariant['kind']): string {
  switch (kind) {
    case 'rounded': return roundedDocument(source)
    case 'tile': return tileDocument(source)
    case 'maskable': return maskableDocument(source)
    default: throw new Error(`app icons: unknown variant ${String(kind)}`)
  }
}

/**
 * Render every install icon from the tile source.
 * @param source - complete `icon.svg` document.
 * @returns one PNG per {@link APP_ICON_VARIANTS} entry, in declaration order.
 */
export async function renderAppIcons(source: string): Promise<readonly { variant: AppIconVariant; png: Buffer }[]> {
  return Promise.all(APP_ICON_VARIANTS.map(async variant => ({
    variant,
    png: await renderPng(documentForVariant(source, variant.kind), variant.size),
  })))
}

async function main(): Promise<void> {
  const icons = await renderAppIcons(await readFile(TILE_SOURCE, 'utf8'))
  await Promise.all(icons.map(async ({ variant, png }) => {
    await writeFile(resolve(ICON_OUTPUT_DIRECTORY, variant.file), png)
  }))
  console.info(`app icons: wrote ${icons.map(icon => icon.variant.file).join(', ')} to ${ICON_OUTPUT_DIRECTORY}`)
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) await main()
