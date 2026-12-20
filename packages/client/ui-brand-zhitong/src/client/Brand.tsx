/** Original Zhitong artwork and optional motion behind the empty composer. */
import { useId, useRef, type MouseEvent, type ReactNode } from 'react'
import type { HeroFrameOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
import { ZHITONG as art } from './artwork.ts'
import css from './Brand.module.css'

/**
 * Render the same silhouette at the size reserved by the host.
 * @param props - Sidebar or conversation mark dimensions.
 * @returns An icon without an extra focus stop or duplicate accessible name.
 */
export function ZhitongMark({ size }: SidebarBrandMarkOwnerProps) {
  const id = useId()
  return (
    <svg data-zhitong-mark="" aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor={art.sky} />
          <stop offset="1" stopColor={art.ink} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${id})`} />
      <path fill={art.paper} d={art.top} />
      <path fill={art.fold} d={art.bottom} />
    </svg>
  )
}

/** @returns The product name in the current theme's text color. */
export function ZhitongName() {
  return <span className={css.name} data-zhitong-name="">{art.wordmark}</span>
}

const INTERACTIVE = 'button,a,input,textarea,select,label,[contenteditable],[role="button"],[role="dialog"],[role="menu"],[role="listbox"],[data-composer-card]'

/**
 * Draw the two folds behind the content only on a deliberate blank-space click.
 * @param props - Home visibility and the conversation's existing children.
 * @returns The layout-neutral frame. Removing the SVG also cancels its animation.
 */
export function ZhitongHome({ hero, children }: HeroFrameOwnerProps & { children: ReactNode }) {
  const layer = useRef<SVGSVGElement>(null)
  function play(event: MouseEvent<HTMLDivElement>): void {
    const svg = layer.current
    if (!svg || event.button !== 0 || !(event.target instanceof Element)
      || !event.currentTarget.contains(event.target) || event.target.closest(INTERACTIVE)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const selection = window.getSelection()
    if (selection && !selection.isCollapsed && event.currentTarget.contains(selection.anchorNode)) return
    if (svg.getAnimations().length !== 0) return
    svg.animate([
      { opacity: 0, transform: 'scale(0.82) translateY(2%)' },
      { opacity: 0.095, offset: 0.35 },
      { opacity: 0, transform: 'scale(1.04) translateY(-2%)' },
    ], { duration: 1450, easing: 'ease-out' })
  }
  return (
    <div className={css.frame} onClick={play}>
      {hero && (
        <svg ref={layer} data-zhitong-home="" aria-hidden="true" className={css.motion} viewBox="0 0 64 64">
          <path d={art.top} fill="currentColor" />
          <path d={art.bottom} fill="currentColor" opacity="0.65" />
        </svg>
      )}
      {children}
    </div>
  )
}
