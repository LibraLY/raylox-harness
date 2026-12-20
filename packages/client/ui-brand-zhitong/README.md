---
description: "Sidebar name, icon and home animation for 智通 Harness."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-zhitong

English | [中文](README.zh.md)

## Summary

A Cordis client plugin displays the 智通 Harness name and folded Z in the sidebar and repeats the mark on the new conversation page.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The [Web and Desktop composition](../../bundle/web-app/cordis.patch.yml) loads the plugin. The expanded sidebar displays the name beside the icon. Collapsing the sidebar leaves the icon visible. Click empty space on the home page for a brief animation. The mark stays still when the system requests reduced motion.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The [client entry](src/client/index.ts) registers two pairs of slots. The sidebar uses `sidebar.brand.mark` and `sidebar.brand.name`. The home page uses `conversation.hero.brand.mark` and `conversation.hero.frame`. Each pair unloads with its surface.

The [artwork](src/client/artwork.ts) defines both folds and their colors on a 64-unit square. After changing it, run `pnpm --dir apps/desktop run render:zhitong` at the repository root to regenerate desktop, welcome and browser icons. Run `pnpm --dir apps/web run render:zhitong-onboarding` with Playwright Chromium installed to rebuild the English and Chinese onboarding illustrations in both palettes.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

The [sidebar](../ui-sidebar/README.md) and [conversation](../ui-conversation/README.md) packages own the slots and layout. The [browser tests](../../../apps/web/tests/zhitong-home.e2e.ts) cover themes, narrow windows, typing and motion.

-----

<a id="model-experience"></a>
## Model Experience

None, as this plugin renders the interface and leaves models, prompts, tools and authorization unchanged.

#### KV Cache effect

None. The plugin adds no request content.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- Enable one brand per set of slots.
- The browser title comes from `DSH_CLIENT_TITLE`. The [packaging configuration](../../../apps/desktop/packaging/README.md#local-macos-dmg-without-release-signing) determines the Mac name, bundle identifier and DMG filename.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
