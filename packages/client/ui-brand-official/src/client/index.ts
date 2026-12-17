/** Raylox brand occupants: the sidebar mark and wordmark, the blank-home hero mark, and the Raylox token layer. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// Type-only: `ctx.theme` and the `useTheme` standard prop come from this service.
import type {} from '@deepseek-ai/dsh-client-ui-theme/client'
import { RAYLOX_TOKENS, RAYLOX_TOKEN_SOURCE } from './brand-tokens.ts'
import { RayloxBrandMark, RayloxWordmark } from './Brand.tsx'

/** Required services: the slot registry, and `theme` for the token layer and the `useTheme` prop. */
export const inject = ['slots', 'theme']

/**
 * Install the Raylox token layer and fill the sidebar brand and blank-home hero seats.
 * Every build profile receives the same brand; no home background decoration is registered.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.theme.overrideTokens(RAYLOX_TOKEN_SOURCE, RAYLOX_TOKENS), 'ui-brand-official: Raylox palette')
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, RayloxBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name' }, RayloxWordmark)
    }))
  ctx.slots.inject('conversation.hero.brand.mark', () =>
    ctx.slots.register({ name: 'conversation.hero.brand.mark' }, RayloxBrandMark))
}
