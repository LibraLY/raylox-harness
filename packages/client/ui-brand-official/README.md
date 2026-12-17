---
description: "Raylox Harness brand layer: the sidebar mark and wordmark, the blank-home mark, and the Raylox token palette."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-official

English | [中文](README.zh.md)

## Summary

This package paints the Raylox brand layer for the Web client: the supplied rounded-square metallic R mark and the Raylox HARNESS wordmark in the sidebar, the same mark before the blank-home headline, and a graphite and warm-silver token override. Every Web and Desktop client build profile mounts it by default, so local and unsigned builds show the same brand as official builds. The package contributes browser presentation only and adds no model requests.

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

The shipped Web and Desktop compositions already mount this plugin. Every client build profile registers all three brand occupants and the token layer; `DSH_CLIENT_BUILD_PROFILE` still selects build metadata and profile values, but it no longer gates which brand renders. The browser document title is a separate build-environment concern: both the `official` and `local` profiles embed `DSH_CLIENT_TITLE=Raylox Harness`, and the Vite shell falls back to `Raylox Harness` when no title is supplied.

### Where the brand appears

- **Expanded sidebar** — a 24 px rounded-square R mark followed by the Raylox wordmark with its 9 px HARNESS descriptor badge. The sidebar row is decorative for assistive technology.
- **Collapsed sidebar rail** — the same 24 px mark in the expand toggle.
- **Blank home** — the mark at 34 px before the headline, occupying `conversation.hero.brand.mark` and replacing the conversation package's animated fish fallback.
- **Theme** — a token override layer sampled from the emblem for both color schemes: graphite, brushed warm silver, and alabaster for primary brand, label, secondary label, sidebar fill, and subtle borders. In light mode the HARNESS badge is solid graphite with inverted text; in dark mode it is a tinted chip with a 26% warm hairline. The mark's ring follows the artwork's rounded-square silhouette at 14% in light mode and 26% in dark mode.

### Home background

This package no longer registers `conversation.hero.frame`, so the shipped home has no click-triggered whale interaction. The legacy renderer and frame-atlas sources under `src/client/home-whale` and `src/client/assets` remain in the tree but are unreferenced; the build does not emit an atlas they would load. Keeping the plain home is intentional.

### Replacing the brand

A deployment with its own identity leaves this package out and composes another package that occupies the sidebar `sidebar.brand.mark` and `sidebar.brand.name` slots and the `conversation.hero.brand.mark` seat, together with its own theme token layer. Occupying the slots is the only composition route; the artwork identity is not configurable.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The sidebar mark and wordmark install as one declaration-aware registration set through nested `ctx.slots.inject()` calls, so the pair works whether this row activates before or after the sidebar declarer, withdraws both occupants when that declaration collapses, and leaves no partial brand mix during HMR. The hero mark is registered independently through `ctx.slots.inject('conversation.hero.brand.mark', ...)`; it appears only while the conversation content declaration is mounted and the blank standalone home renders the seat. The token layer is installed by one `ctx.effect(() => ctx.theme.overrideTokens('@deepseek-ai/dsh-client-ui-brand-official', RAYLOX_TOKENS))`, so plugin unload or HMR removes the layer and restores whatever palette it covered. Both components read the active scheme through the global `useTheme(snapshot => snapshot.active.colorScheme)` standard prop, which is why the plugin injects `theme`. The mark is imported from `src/client/assets/raylox-mark.png`; the client build emits it under `lib/assets/` through the package asset route. The browser title is a build-environment concern (`DSH_CLIENT_TITLE`), outside the slot system. The legacy `home-whale` renderer and its tests stay in the package as unreferenced source; nothing mounts or imports them, and no official whale feedback remains.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the brand surface is not enough. They move from the slots this package occupies to the shell that renders them.

- [ui-sidebar](../ui-sidebar/README.md) — declares `sidebar.brand.mark` and `sidebar.brand.name` and renders their fallbacks.
- [ui-conversation](../ui-conversation/README.md) — declares `conversation.hero.brand.mark` in the hero and the `conversation.hero.frame` layer this package leaves unoccupied.
- [Web client architecture](../../../docs/subsystems/web-client.md) — how browser plugin rows load and register slots.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package contributes browser presentation only; nothing here reaches a model request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define how brand presentation is supplied. They are current package constraints, not a brand-design comparison or a task backlog.

- **One occupant set** — alternative presentation belongs in another Cordis package occupying the same slots.
- **Fixed artwork** — the Raylox mark, wordmark, palette, and descriptor badge are built-in presentation; a different identity composes another package.
- **The browser title is independent** — `DSH_CLIENT_TITLE` selects title text at build time rather than through a UI slot.
- **Legacy whale source is unregistered** — `src/client/home-whale` remains only as unreferenced source; it receives no product support and is not loaded by any composition.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
