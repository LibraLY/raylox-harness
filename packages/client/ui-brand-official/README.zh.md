---
description: "Raylox Harness 品牌层：侧栏徽标与字标、空白首页徽标，以及 Raylox 配色 token。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-official

[English](README.md) | 中文

## 概述

本包为 Web 客户端绘制 Raylox 品牌层：侧栏中的圆角方形金属 R 徽标与 Raylox HARNESS 字标、空白首页标题前的同一徽标，以及石墨黑与暖银配色 token 覆盖层。所有 Web 与 Desktop 客户端构建 profile 默认挂载本包，因此本地构建与 unsigned 构建和 official 构建显示同一品牌。本包只贡献浏览器呈现，不增加模型请求。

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

随产品提供的 Web 与 Desktop 组合已挂载本插件。所有客户端构建 profile 都会注册三个品牌填充与 token 层；`DSH_CLIENT_BUILD_PROFILE` 仍选择构建元数据与 profile 取值，但不再决定渲染哪个品牌。浏览器文档标题是独立的构建环境事项：`official` 与 `local` profile 都内置 `DSH_CLIENT_TITLE=Raylox Harness`，未提供标题时 Vite 外壳也回退到 `Raylox Harness`。

### 品牌出现的位置

- **展开的侧栏**——24 px 圆角方形 R 徽标，后接带 9 px HARNESS 描述徽章的 Raylox 字标。该行为辅助技术标记为装饰。
- **收起的侧栏轨道**——展开按钮中使用同一 24 px 徽标。
- **空白首页**——标题前 34 px 徽标，占据 `conversation.hero.brand.mark`，替代会话包中动画鱼形回退。
- **主题**——从标志取色的双色方案 token 覆盖层：主品牌、主文字、次级文字、侧栏底色与细边框分别取石墨黑、拉丝暖银与石膏白。浅色模式下 HARNESS 徽章为石墨黑实底配反色文字；深色模式下为带 26% 暖色发丝边的浅染色块。徽标描边沿图形自身的圆角方形轮廓，浅色与深色分别为 14% 与 26%。

### 首页背景

本包不再注册 `conversation.hero.frame`，因此随产品提供的首页没有点击触发的鲸鱼互动。`src/client/home-whale` 与 `src/client/assets` 下的旧绘制器与帧图源码仍留在仓库中，但未被引用；构建也不会再产出它们会加载的帧图。保持空白首页是有意为之。

### 替换品牌

自有身份的部署不组合本包，而是组合另一个占据侧栏 `sidebar.brand.mark`、`sidebar.brand.name` 两个 slot 与 `conversation.hero.brand.mark` 席位，并自带主题 token 层的包。占据这些 slot 是唯一的组合路径；品牌图形身份不可配置。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

侧栏徽标与字标通过嵌套的 `ctx.slots.inject()` 调用作为一组声明感知的注册安装：因此无论本行在侧栏声明者之前还是之后激活，这组注册都能工作；声明消失时两个填充一并撤回，HMR 期间也不会留下残缺的品牌混合。首屏徽标通过 `ctx.slots.inject('conversation.hero.brand.mark', ...)` 独立注册；仅在会话内容声明已挂载且空白独立首页渲染该席位时出现。token 层由一次 `ctx.effect(() => ctx.theme.overrideTokens('@deepseek-ai/dsh-client-ui-brand-official', RAYLOX_TOKENS))` 安装，因此插件卸载或 HMR 会移除该层并恢复它原先覆盖的配色。两个组件都通过全局 `useTheme(snapshot => snapshot.active.colorScheme)` 标准 prop 读取当前配色，所以插件 inject `theme`。徽标从 `src/client/assets/raylox-mark.png` 导入；客户端构建通过包 asset 路由把它输出到 `lib/assets/`。浏览器标题属于构建环境（`DSH_CLIENT_TITLE`），不在 slot 系统之内。旧的 `home-whale` 绘制器及其测试作为未引用源码保留在本包中；没有任何位置挂载或导入它们，也不再有官方鲸鱼反馈。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当品牌面不够用时阅读以下页面。它们从本包占据的 slot 进入渲染这些 slot 的外壳。

- [ui-sidebar](../ui-sidebar/README.zh.md)——声明 `sidebar.brand.mark` 与 `sidebar.brand.name` 并渲染其回退。
- [ui-conversation](../ui-conversation/README.zh.md)——在首屏声明 `conversation.hero.brand.mark`，以及本包留空的 `conversation.hero.frame` 层。
- [Web 客户端架构](../../../docs/subsystems/web-client.zh.md)——浏览器插件行如何加载并注册 slot。

-----

<a id="model-experience"></a>
## 模型体验

无，因为本包只贡献浏览器呈现；这里没有任何内容进入模型请求。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制界定了品牌呈现的供给方式。它们是当前包约束，不是品牌设计对比或任务积压。

- **只有一组填充**——替代呈现属于占据相同 slot 的另一个 Cordis 包。
- **图形固定**——Raylox 徽标、字标、配色与描述徽章是内置呈现；其他身份需组合另一个包。
- **浏览器标题独立**——`DSH_CLIENT_TITLE` 在构建时选择标题文本，而非通过 UI slot。
- **旧鲸鱼源码未注册**——`src/client/home-whale` 仅作为未引用源码保留；不受产品支持，也不会被任何组合加载。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
