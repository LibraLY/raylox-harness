// @vitest-environment jsdom
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { themeHooks } from '@deepseek-ai/dsh-client-test-runtime'
import { apply, inject } from '../src/client/index.ts'
import { RayloxBrandMark, RayloxWordmark } from '../src/client/Brand.tsx'
import { RAYLOX_TOKEN_SOURCE, RAYLOX_TOKENS } from '../src/client/brand-tokens.ts'
import { apply as hostApply } from '../src/index.ts'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const SIDEBAR_MARK = 'sidebar.brand.mark'
const SIDEBAR_NAME = 'sidebar.brand.name'
const HERO_MARK = 'conversation.hero.brand.mark'
const HERO_FRAME = 'conversation.hero.frame'
const BRAND_HOLES = [SIDEBAR_MARK, SIDEBAR_NAME, HERO_MARK] as const
const HOLES = [...BRAND_HOLES, HERO_FRAME] as const

async function bench(declare = true) {
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  const disposeTokens = vi.fn()
  const theme = { overrideTokens: vi.fn(() => disposeTokens) }
  ctx.provide('theme', theme as never)
  const slots = ctx.get('slots') as SlotRegistry
  const declareHoles = () => slots.register({
    name: 'root',
    children: Object.fromEntries(HOLES.map(name => [name, {
      kind: name === HERO_FRAME ? 'hoc' : 'single',
      scope: 'root',
    }])),
  } as never, () => null)
  const disposeHoles = declare ? declareHoles() : undefined
  return { ctx, slots, theme, disposeTokens, declareHoles, disposeHoles }
}

function brandCounts(slots: SlotRegistry) {
  return Object.fromEntries(HOLES.map(hole => [hole, slots.entries(hole).length]))
}

describe('Raylox browser-brand plugin', () => {
  it('keeps the host Loader entry inert', () => {
    expect(hostApply).not.toThrow()
  })

  it('declares the slot registry and the theme owner of the token layer and useTheme prop', () => {
    expect(inject).toEqual(['slots', 'theme'])
  })

  it.each(['local', 'official'] as const)('fills the sidebar brand and blank-home mark in the %s profile', async (profile) => {
    vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', profile)
    const subject = await bench()
    const fiber = subject.ctx.plugin({ inject: [...inject], apply })
    try {
      await fiber.await()
      expect(brandCounts(subject.slots)).toEqual({
        [SIDEBAR_MARK]: 1,
        [SIDEBAR_NAME]: 1,
        [HERO_MARK]: 1,
        [HERO_FRAME]: 0,
      })
    } finally {
      await fiber.dispose()
    }
  })

  it('stacks the Raylox palette under this package and removes it on teardown', async () => {
    const subject = await bench()
    const fiber = subject.ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    expect(subject.theme.overrideTokens).toHaveBeenCalledExactlyOnceWith(RAYLOX_TOKEN_SOURCE, RAYLOX_TOKENS)
    expect(subject.disposeTokens).not.toHaveBeenCalled()
    await fiber.dispose()
    expect(subject.disposeTokens).toHaveBeenCalledOnce()
  })

  it('fills declarations before or after apply and withdraws every brand occupant', async () => {
    vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', 'local')
    const before = await bench()
    const fiber = before.ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(1)
    expect(before.slots.entries(HERO_FRAME)).toHaveLength(0)

    before.disposeHoles?.()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(0)
    before.declareHoles()
    await Promise.resolve()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(1)

    await fiber.dispose()
    for (const hole of BRAND_HOLES) expect(before.slots.entries(hole)).toHaveLength(0)

    const after = await bench(false)
    await after.ctx.plugin({ inject: [...inject], apply }).await()
    for (const hole of BRAND_HOLES) expect(after.slots.entries(hole)).toHaveLength(0)
    after.declareHoles()
    await Promise.resolve()
    for (const hole of BRAND_HOLES) expect(after.slots.entries(hole)).toHaveLength(1)
    expect(after.slots.entries(HERO_FRAME)).toHaveLength(0)
  })

  it('leaves the home background layer unoccupied and keeps the hero mark on the Raylox artwork', async () => {
    vi.stubEnv('DSH_CLIENT_BUILD_PROFILE', 'official')
    const subject = await bench()
    const fiber = subject.ctx.plugin({ inject: [...inject], apply })
    try {
      await fiber.await()
      expect(subject.slots.entries(HERO_FRAME)).toHaveLength(0)
      const [entry] = subject.slots.entries(HERO_MARK)
      expect(entry?.component).toBeTypeOf('function')
      expect(entry?.options.id).toBeUndefined()
    } finally {
      await fiber.dispose()
    }
  })

  it('draws the supplied rounded-square mark at the slot edge and reports the active scheme', () => {
    const light = themeHooks()
    const mark = render(<RayloxBrandMark size={34} {...light} />)
    const image = mark.container.querySelector('img')
    expect(image?.getAttribute('src')).toContain('raylox-mark')
    expect(image?.getAttribute('alt')).toBe('')
    expect(image?.getAttribute('width')).toBe('34')
    expect(image?.getAttribute('data-color-scheme')).toBe('light')
    mark.rerender(<RayloxBrandMark size={24} {...themeHooks({ colorScheme: 'dark' })} />)
    expect(image?.getAttribute('width')).toBe('24')
    expect(image?.getAttribute('data-color-scheme')).toBe('dark')
  })

  it('renders the Raylox wordmark with its compact HARNESS badge in both schemes', () => {
    const view = render(<RayloxWordmark {...themeHooks()} />)
    const wordmark = view.getByRole('img', { name: 'Raylox Harness' })
    expect(wordmark.textContent).toBe('RayloxHARNESS')
    expect(wordmark.getAttribute('data-color-scheme')).toBe('light')
    view.rerender(<RayloxWordmark {...themeHooks({ colorScheme: 'dark' })} />)
    expect(wordmark.getAttribute('data-color-scheme')).toBe('dark')
  })
})
