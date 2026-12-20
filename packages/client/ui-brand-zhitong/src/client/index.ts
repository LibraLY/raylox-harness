/** Zhitong occupies all brand slots in the shipped Web and Desktop composition. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { ZhitongMark, ZhitongName, ZhitongHome } from './Brand.tsx'

/** Each surface can mount or unload independently. */
export const inject = ['slots']

/**
 * Register both pairs together so a partially loaded surface keeps its own fallback.
 * @param ctx - Client context that owns the registration lifetime.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, ZhitongMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name' }, ZhitongName)
    }))
  ctx.slots.inject('conversation.hero.brand.mark', () =>
    ctx.slots.inject('conversation.hero.frame', function* () {
      yield ctx.slots.register({ name: 'conversation.hero.brand.mark' }, ZhitongMark)
      yield ctx.slots.register({ name: 'conversation.hero.frame', id: 'zhitong' }, ZhitongHome)
    }))
}
