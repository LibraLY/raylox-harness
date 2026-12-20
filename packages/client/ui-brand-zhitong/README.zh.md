---
description: "智通 Harness 的侧栏名称、图标与首页动画。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-zhitong

[English](README.md) | 中文

## 概述

智通 Harness 用一个独立的 Cordis 客户端插件在侧栏显示名称和图标，并在新会话首页显示同一枚折纸形的 Z。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

[Web 和桌面端的装配配置](../../bundle/web-app/cordis.patch.yml)已经加载本包。展开侧栏可以看到产品名，收起后只保留图标。点击首页空白区域可以播放一次短动画。系统打开“减少动态效果”后，图标保持静止。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

[客户端入口](src/client/index.ts)分别注册两组插槽。侧栏使用 `sidebar.brand.mark` 和 `sidebar.brand.name`，新会话首页使用 `conversation.hero.brand.mark` 和 `conversation.hero.frame`。页面卸载时，相应的注册一起释放。

[图形源文件](src/client/artwork.ts)以 64 个单位为边长定义折面和颜色。修改后从仓库根目录运行 `pnpm --dir apps/desktop run render:zhitong`，重新生成桌面、欢迎页和浏览器图标。安装 Playwright Chromium 后，运行 `pnpm --dir apps/web run render:zhitong-onboarding` 重新生成中英文引导页的深浅色示意图。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

[侧栏](../ui-sidebar/README.zh.md)与[会话界面](../ui-conversation/README.zh.md)定义插槽和默认布局。[首页浏览器测试](../../../apps/web/tests/zhitong-home.e2e.ts)检查主题、窄窗口、输入和动画。

-----

<a id="model-experience"></a>
## 模型体验

无。本包只绘制界面，不改变模型、提示词、工具或授权。

#### KV Cache 影响

无。插件不向请求添加内容。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

- 同一组插槽只应启用一个品牌。
- 浏览器标题由 `DSH_CLIENT_TITLE` 指定。应用名称、标识符和 DMG 文件名由[打包配置](../../../apps/desktop/packaging/README.zh.md#local-macos-dmg-without-release-signing)指定。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
