/** Keyless real-profile checks for the Zhitong home artwork and native input isolation. */
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { launchWebScaffold, watchConsole, type WebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'

const artifacts = fileURLToPath(new URL('../../../.artifacts/zhitong/home/', import.meta.url))

describe('Zhitong home in the default web profile', () => {
  let scaffold: WebScaffold
  let browser: Browser
  let page: Page
  let consoleState: ReturnType<typeof watchConsole>
  let captureDir: string

  beforeAll(async () => {
    await mkdir(artifacts, { recursive: true })
    captureDir = await mkdtemp(join(artifacts, 'run-'))
    scaffold = await launchWebScaffold({ firstUse: true })
    browser = await chromium.launch()
    page = await browser.newPage({ viewport: { width: 1440, height: 960 }, locale: ZH_BROWSER_LOCALE })
    consoleState = watchConsole(page)
    await page.goto(scaffold.authenticatedUrl)
    await page.locator('[data-zhitong-home]').waitFor({ state: 'attached' })
    await page.locator('[data-composer-input]').waitFor()
  }, 120_000)

  afterAll(async () => {
    try {
      await browser?.close()
    } finally {
      await scaffold?.close()
    }
  })

  it('renders a single brand in both sidebar states and on the home page', async () => {
    const name = page.locator('[data-zhitong-name]')
    const mark = page.locator('[data-zhitong-mark][width="24"]')
    await name.waitFor()
    expect(await name.textContent()).toBe('智通 Harness')
    expect(await mark.count()).toBe(1)
    expect(await page.locator('[data-zhitong-mark][width="34"]').count()).toBe(1)
    expect(await page.locator('[data-home-whale]').count()).toBe(0)
    await page.screenshot({ path: captureDir + '/idle.png' })
    await page.getByRole('button', { name: '收起侧边栏', exact: true }).click()
    await name.waitFor({ state: 'hidden' })
    await mark.waitFor()
    expect(await mark.count()).toBe(1)
    await page.screenshot({ path: captureDir + '/collapsed.png' })
    await page.getByRole('button', { name: '打开侧边栏', exact: true }).first().click()
    await name.waitFor()
  })

  async function clickBlankSpace() {
    const box = await page.locator('[data-conversation-content]').boundingBox()
    if (!box) throw new Error('Missing home conversation')
    await page.mouse.click(box.x + box.width * 0.78, box.y + box.height * 0.18)
  }

  it('plays one transient mark on a blank click and respects reduced motion', async () => {
    const layer = page.locator('[data-zhitong-home]')
    await clickBlankSpace()
    await expect.poll(() => layer.evaluate(node => node.getAnimations().length)).toBe(1)
    await clickBlankSpace()
    expect(await layer.evaluate(node => node.getAnimations().length)).toBe(1)
    await expect.poll(() => layer.evaluate(node => Number(getComputedStyle(node).opacity))).toBeGreaterThan(0.04)
    await page.screenshot({ path: captureDir + '/motion.png' })
    await layer.evaluate(node => Promise.all(node.getAnimations().map(async (animation) => { await animation.finished })))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    try {
      await clickBlankSpace()
      expect(await layer.evaluate(node => node.getAnimations().length)).toBe(0)
    } finally {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
  })

  it('keeps native draft editing independent of the decoration', async () => {
    const input = page.locator('[data-composer-input]')
    await input.fill('保留这个试用草稿')
    const layer = page.locator('[data-zhitong-home]')
    expect(await layer.evaluate(node => node.getAnimations().length)).toBe(0)
    await input.click()
    expect(await layer.evaluate(node => node.getAnimations().length)).toBe(0)
    expect(await input.innerText()).toBe('保留这个试用草稿')
    await input.press('ControlOrMeta+A')
    await input.press('Backspace')
  })

  it('paints the decoration between the Conversation background and the home content', async () => {
    const order = await page.locator('[data-zhitong-home]').evaluate((node) => {
      // The layer's negative z-index resolves in the nearest ancestor that establishes a stacking context. Walk up to
      // the document root and report the first one, which must be the home Conversation root that paints the background.
      const stacking = (element: Element): boolean => {
        const style = getComputedStyle(element)
        return style.isolation === 'isolate' || (style.zIndex !== 'auto' && style.position !== 'static')
          || style.transform !== 'none' || style.opacity !== '1' || style.filter !== 'none'
      }
      let context: Element | null = node.parentElement
      while (context !== null && context !== document.documentElement && !stacking(context)) context = context.parentElement
      if (context === null || context === document.documentElement) return { found: false }
      return {
        found: true,
        layerZIndex: getComputedStyle(node).zIndex,
        conversationPhase: context.getAttribute('data-phase'),
        isolation: getComputedStyle(context).isolation,
        paintsBackground: getComputedStyle(context).backgroundColor !== 'rgba(0, 0, 0, 0)',
      }
    })
    expect(order).toEqual({
      found: true, layerZIndex: '-1', conversationPhase: 'hero', isolation: 'isolate', paintsBackground: true,
    })
  })

  it('loads from the default composition without a separately enabled bundle', async () => {
    await page.reload()
    await page.locator('[data-zhitong-home]').waitFor({ state: 'attached' })
    const facts = await page.locator('[data-zhitong-home]').evaluate(node => ({
      count: document.querySelectorAll('[data-zhitong-home]').length,
      hiddenFromAssistiveTech: node.getAttribute('aria-hidden'),
      pointerEvents: getComputedStyle(node).pointerEvents,
      nativeComposer: document.querySelectorAll('[data-composer-seat]').length,
      scrollInChildrenOutlet: node.parentElement?.querySelector(
        ':scope > [data-slot-children="conversation.hero.frame"] > [data-conversation-scroll]',
      ) != null,
    }))
    expect(facts).toMatchInlineSnapshot(`
      {
        "count": 1,
        "hiddenFromAssistiveTech": "true",
        "nativeComposer": 1,
        "pointerEvents": "none",
        "scrollInChildrenOutlet": true,
      }
    `)
    expect(consoleState.pageErrors).toEqual([])
    expect(consoleState.warnings).toEqual([])
  })

  it('adapts the mark to dark mode and fits narrow windows', async () => {
    const settings = scaffold.ctx.get('settings')!
    const layer = page.locator('[data-zhitong-home]')
    await settings.update('ui-theme', { preference: 'light' })
    await expect.poll(() => page.locator('body').getAttribute('data-ds-dark-theme')).toBeNull()
    const lightInk = await layer.evaluate(node => getComputedStyle(node).color)
    try {
      await settings.update('ui-theme', { preference: 'dark' })
      await expect.poll(() => page.locator('body').getAttribute('data-ds-dark-theme')).toBe('')
      await expect.poll(() => layer.evaluate(node => getComputedStyle(node).color)).not.toBe(lightInk)
      await page.screenshot({ path: captureDir + '/dark.png' })
      await page.setViewportSize({ width: 520, height: 600 })
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(520)
      await page.screenshot({ path: captureDir + '/narrow.png' })
    } finally {
      await page.setViewportSize({ width: 1440, height: 960 })
      await settings.update('ui-theme', { preference: 'light' })
    }
  })
})
