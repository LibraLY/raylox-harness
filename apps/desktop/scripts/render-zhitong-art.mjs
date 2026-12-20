/** Derive the Mac tile, welcome logo and Web install assets from the brand plugin's vector paths. */
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { ZHITONG as art } from '../../../packages/client/ui-brand-zhitong/src/client/artwork.ts'

const desktop = join(import.meta.dirname, '..')
const web = join(desktop, '../web/public')

const gradients = `<defs>
  <linearGradient id="tile" x2=".8" y2="1">
    <stop stop-color="${art.sky}"/><stop offset="1" stop-color="${art.ink}"/>
  </linearGradient>
  <linearGradient id="edge" x2="0" y2="1">
    <stop stop-color="#fff" stop-opacity=".36"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/>
    <stop offset="1" stop-color="#04165e" stop-opacity=".24"/>
  </linearGradient>
</defs>`
const glyph = `<path fill="${art.paper}" d="${art.top}"/>
<path fill="${art.fold}" d="${art.bottom}"/>`
const tile = `<rect width="64" height="64" rx="14.375" fill="url(#tile)"/>`
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
${gradients}
<defs>
  <filter id="lift" x="-20%" y="-20%" width="140%" height="150%">
    <feGaussianBlur stdDeviation="14"/>
  </filter>
  <linearGradient id="shine" x1=".15" x2=".4" y2="1">
    <stop stop-color="#8edcff" stop-opacity=".28"/><stop offset=".68" stop-color="#6992ff" stop-opacity="0"/>
  </linearGradient>
</defs>
<rect x="106" y="119" width="812" height="810" rx="190" fill="#05173d" opacity=".25" filter="url(#lift)"/>
<g transform="translate(100 100) scale(12.875)">
  ${tile}
  <rect width="64" height="64" rx="14.375" fill="url(#shine)"/>
  <rect x=".25" y=".25" width="63.5" height="63.5" rx="14.125" stroke="url(#edge)" stroke-width=".5" fill="none"/>
  ${glyph}
</g>
</svg>\n`

const mark = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">
${gradients}
${tile}
${glyph}
</svg>\n`

// Keep the square tile intact so launchers can apply their own corner mask.
const install = `<svg xmlns="http://www.w3.org/2000/svg" width="1104" height="1104" viewBox="0 0 1104 1104">
${gradients}
<g id="install-tile">
  <rect x="40" y="32" width="1024" height="1024" fill="url(#tile)"/>
  <g id="install-mark"><g transform="translate(40 32) scale(16)">
    ${glyph}
  </g></g>
</g>
</svg>\n`

/**
 * @param {string} svg - Vector document.
 * @param {number} size - Output width and height in pixels.
 * @param {string} path - Package resource destination.
 */
async function png(svg, size, path) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path)
}

await Promise.all([
  writeFile(join(desktop, 'resources/icon-macos.svg'), icon),
  png(icon, 1024, join(desktop, 'resources/icon-macos.png')),
  writeFile(join(desktop, 'renderer/assets/welcome-brand.svg'), mark),
  writeFile(join(web, 'favicon.svg'), mark),
  writeFile(join(web, 'favicon-dark.svg'), mark),
  writeFile(join(desktop, 'resources/icon.svg'), install),
  png(install, 1104, join(desktop, 'resources/icon.png')),
])
