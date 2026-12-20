/** Render the two localized onboarding illustrations from small, self-contained browser layouts. */
import { join } from 'node:path'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { ZHITONG } from '../../../packages/client/ui-brand-zhitong/src/client/artwork.ts'

const directory = join(import.meta.dirname, '../../../packages/client/ui-settings-account/src/client/assets')
const style = `
* { box-sizing: border-box }
body {
  --fg: #192335; --dim: #707c91; --sheet: #fff; --tint: #f2f6ff; --accent: #2263dc; --border: #dfe6f5;
  --active: #e1ebff; --shade: rgba(47, 87, 185, .14); --pale: #f7f9fc;
  margin: 0; color: var(--fg); font: 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
  -webkit-font-smoothing: antialiased;
}
body.dark {
  --fg: #f0f4fe; --dim: #a3b0c5; --sheet: #1d2028; --tint: #191e2a; --accent: #8db7ff; --border: #353e51;
  --active: #283e65; --shade: rgba(1, 9, 34, .42); --pale: #252a35;
}
main { position: relative; overflow: hidden; isolation: isolate; width: 100%; height: 100vh }
main.welcome { mask-image: linear-gradient(#000 69%, transparent 97%) }
section {
  position: absolute; overflow: hidden; background: var(--sheet); border: 1px solid var(--border);
  border-radius: 19px; box-shadow: 0 14px 34px var(--shade), 0 2px 12px var(--shade);
}
header, .row, .line, .dots, .logo { display: flex; align-items: center; gap: 9px }
.line, header { justify-content: space-between }
.dots { gap: 6px; height: 22px }
i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #ff685f }
i:nth-child(2) { background: #ffbd43 }
i:nth-child(3) { background: #30c780 }
.logo { font-size: 16px; letter-spacing: -.45px; font-weight: 620; margin: 17px 5px 21px }
small { font-size: 12px; color: var(--dim); font-weight: 400 }
aside { width: 226px; padding: 14px 15px; height: 100%; background: linear-gradient(var(--tint), var(--pale)) }
.window { left: 336px; top: 42px; width: 914px; height: 624px }
.row { padding: 9px 11px; border-radius: 8px; white-space: nowrap }
.row small { margin-left: auto; font-size: 11px }
.row.active { background: var(--active); color: var(--accent); font-weight: 550 }
.new { justify-content: center; background: var(--sheet); border: 1px solid var(--border); margin-bottom: 11px }
.workspace { padding: 16px; left: 276px; top: 225px; width: 275px; border-radius: 17px }
.workspace header { padding: 0 10px; margin-bottom: 8px; color: var(--dim) }
.workspace .row { min-height: 33px; padding-block: 7px }
.folder { display: block; color: var(--accent); flex-shrink: 0 }
article { position: absolute; inset: 60px 54px 32px 285px; font-size: 15px; line-height: 1.65 }
.question { float: right; max-width: 89%; background: var(--tint); padding: 13px 20px; border-radius: 20px 20px 6px 20px }
.response { clear: both; padding-block: 48px 16px; font-weight: 600; font-size: 19px }
.task { display: grid; grid-template-columns: 1fr 130px; padding: 13px 0; border-top: 1px solid var(--border) }
.task span:last-child { color: var(--dim) }
.composer { margin-top: 44px; padding: 14px; border: 1px solid var(--border); border-radius: 16px; color: var(--dim) }
.files { left: 68px; top: 464px; width: 533px; height: 254px }
.files aside { width: 153px }
.files header { padding: 19px 22px 15px; font-weight: 580 }
.files article { inset: 0 0 0 153px; font-size: 13px }
.files article .row { padding: 7px 21px }
.files .list { display: grid; gap: 7px; padding: 7px 0 0 69px }
.files .list div { display: flex; align-items: center; gap: 10px }
.chip { width: 22px; height: 24px; border-radius: 5px; font: 650 13px/24px sans-serif; color: white; text-align: center }
.recharge .window { width: 212px; height: 447px; left: 32px; top: 27px }
.recharge .window aside { width: 100% }
.recharge aside .line { color: var(--dim); padding: 12px 10px 4px }
.settings { width: 429px; height: 306px; top: 134px; left: 132px; padding: 18px }
.settings header { font-weight: 600; font-size: 15px; padding: 0 4px 18px }
.settings .panes { display: grid; grid-template-columns: 116px 1fr; gap: 16px }
.settings .row { font-size: 12px; min-height: 34px }
fieldset { padding: 15px; border: 1px solid var(--border); border-radius: 12px; margin: 0 0 13px }
.avatar { border-radius: 50%; width: 29px; height: 29px; background: var(--active); color: var(--accent); display: grid; place-items: center }
.balance { padding-block: 1px 13px; margin-bottom: 12px; border-bottom: 1px solid var(--border) }
.pay { padding: 7px 16px; background: var(--fg); color: var(--sheet); border-radius: 8px; font-weight: 550 }
`

/** @param {boolean} chinese - Use the Chinese interface samples. */
function illustrations(chinese) {
  const t = (zh, en) => chinese ? zh : en
  const dots = '<div class="dots"><i></i><i></i><i></i></div>'
  const folder = `<svg class="folder" viewBox="0 0 20 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4">
    <path d="M2 14V4Q2 2 4 2H8L10 4H16Q18 4 18 6V14Q18 16 16 16H4Q2 16 2 14ZM2 7H18"/></svg>`
  const mark = `<svg viewBox="0 0 64 64" width="22" height="22">
    <defs><linearGradient id="tile" x2=".8" y2="1">
      <stop stop-color="${ZHITONG.sky}"/><stop offset="1" stop-color="${ZHITONG.ink}"/>
    </linearGradient></defs>
    <rect width="64" height="64" rx="16" fill="url(#tile)"/>
    <path fill="${ZHITONG.paper}" d="${ZHITONG.top}"/><path fill="${ZHITONG.fold}" d="${ZHITONG.bottom}"/></svg>`
  const sidebar = `${dots}<div class="logo">${mark}${ZHITONG.wordmark}</div>
    <div class="row new">＋　${t('新会话', 'New session')}</div><div class="row">⊞　${t('插件', 'Plugins')}</div>`
  const spaces = t('工作区', 'Workspaces')
  const workspace = t('默认工作区', 'Default workspace')
  const notes = t('整理会议纪要', 'Summarize minutes')
  const rows = [t('汇总季度数据', 'Quarterly figures'), notes, t('编写项目周报', 'Project status report'), t('核对采购清单', 'Check purchase list')]
  const sessions = `<div class="row">${folder}<b>${workspace}</b></div>`
    + rows.map((name, i) => `<div class="row ${i === 1 ? 'active' : ''}">${name}<small>${[9, 16, 42, 58][i]}m</small></div>`).join('')
  const actions = [t('汇总各部门进度', 'Collect team updates'), t('准备项目评审材料', 'Prepare review materials'), t('确认交付时间', 'Confirm delivery dates')]
  const schedule = actions.map((task, i) => `<div class="task"><span>${task}</span>
    <span>${t(['周一', '周三', '周五'][i], ['Monday', 'Wednesday', 'Friday'][i])}</span></div>`).join('')
  const welcome = `<section class="window"><aside>${sidebar}</aside>
    <article><div class="question">${t('请从会议纪要中整理下周的工作安排。', 'Summarize next week’s tasks from the meeting notes.')}</div>
      <div class="response">${t('下周工作安排', 'Next week’s tasks')}</div>${schedule}
      <div class="composer">${t('发消息或创建任务', 'Send a message or create a task')}</div></article></section>
    <section class="workspace"><header>${spaces}<span>⌕　＋</span></header>${sessions}</section>
    <section class="files"><aside>${dots}<div class="row">${t('最近使用', 'Recents')}</div>
      <div class="row active">${folder}${t('文稿', 'Documents')}</div>
      <div class="row">${t('下载', 'Downloads')}</div></aside>
      <article><header>zhitong-harness</header><div class="row">${folder}default-workspace</div>
        <div class="list"><div><span class="chip" style="background:#3679da">W</span>${t('会议纪要', 'Meeting notes')}.docx</div>
        <div><span class="chip" style="background:#149574">X</span>${t('进度汇总', 'Progress')}.xlsx</div></div></article></section>`
  const recharge = `<section class="window"><aside>${sidebar}<div class="line">${spaces}</div>${sessions}</aside></section>
    <section class="settings"><header>${t('设置', 'Settings')}<small>×</small></header>
    <div class="panes"><div><div class="row active">${t('账号与余额', 'Account')}</div>
      <div class="row">${t('通用设置', 'General')}</div><div class="row">${t('模型', 'Models')}</div>
      <div class="row">${t('Agent 预设', 'Agent presets')}</div></div>
      <div><fieldset><div class="line"><div class="avatar">D</div><b>DeepSeek</b><small>${t('账号管理', 'Account')}</small></div></fieldset>
        <fieldset><div class="line balance">${t('账户余额', 'Balance')}<b>••••</b></div>
          <div class="line"><small>${t('查看用量', 'View usage')}</small><span class="pay">${t('充值', 'Add credits')}</span></div>
        </fieldset></div></div></section>`
  return { welcome, recharge }
}

// Render on a transparent canvas at the original density. Each palette includes its own shadows.
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ deviceScaleFactor: 3, offline: true })
  for (const chinese of [true, false]) {
    for (const [name, body] of Object.entries(illustrations(chinese))) {
      const welcome = name === 'welcome'
      await page.setViewportSize(welcome ? { width: 1331, height: 827 } : { width: 594, height: 509 })
      for (const dark of [false, true]) {
        const target = 'onboarding-' + name + (chinese ? '-zh' : '') + (dark ? '-dark' : '') + '.webp'
        await page.setContent(`<!doctype html><html lang="${chinese ? 'zh' : 'en'}"><style>${style}</style>
          <body class="${dark ? 'dark' : ''}"><main class="${name}">${body}</main></body></html>`)
        await page.evaluate(() => document.fonts.ready)
        const bytes = await page.screenshot({ omitBackground: true })
        await sharp(bytes).webp({ quality: 92 }).toFile(join(directory, target))
      }
    }
  }
} finally {
  await browser.close()
}
