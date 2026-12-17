/** Raylox sidebar and blank-home brand artwork drawn from the supplied rounded-square R emblem. */
import type { GlobalStandardProps } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { HeroBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { SidebarBrandMarkOwnerProps } from '@deepseek-ai/dsh-client-ui-sidebar/client'
// Type-only: the `useTheme` standard prop merge.
import type {} from '@deepseek-ai/dsh-client-ui-theme/client'
import markUrl from './assets/raylox-mark.png'
import css from './Brand.module.css'

/** Fixed brand identity drawn by the artwork; proper nouns stay the same in every locale. */
const RAYLOX = {
  word: 'Raylox',
  badge: 'HARNESS',
  accessibleName: 'Raylox Harness',
} as const

/** Owner geometry of either brand-mark seat plus the theme standard prop. */
export type RayloxBrandMarkProps = SidebarBrandMarkOwnerProps & HeroBrandMarkOwnerProps & Pick<GlobalStandardProps, 'useTheme'>

/**
 * Render the supplied Raylox emblem at the square edge requested by the host slot.
 * @param props - Requested mark size and the theme standard prop.
 * @returns the Raylox brand mark with a rounded-square ring.
 */
export function RayloxBrandMark({ size, useTheme }: RayloxBrandMarkProps) {
  const colorScheme = useTheme(snapshot => snapshot.active.colorScheme)
  return (
    <img
      className={css.mark}
      src={markUrl}
      width={size}
      height={size}
      alt=""
      draggable={false}
      decoding="async"
      data-raylox-brand-mark=""
      data-color-scheme={colorScheme}
    />
  )
}

/**
 * Render the Raylox wordmark with its compact HARNESS descriptor badge.
 * @param props - The theme standard prop that selects the light or dark badge.
 * @returns the Raylox wordmark.
 */
export function RayloxWordmark({ useTheme }: Pick<GlobalStandardProps, 'useTheme'>) {
  const colorScheme = useTheme(snapshot => snapshot.active.colorScheme)
  return (
    <span
      className={css.wordmark}
      role="img"
      aria-label={RAYLOX.accessibleName}
      data-raylox-wordmark=""
      data-color-scheme={colorScheme}
    >
      <span className={css.wordmarkName}>{RAYLOX.word}</span>
      <span className={css.badge}>{RAYLOX.badge}</span>
    </span>
  )
}
