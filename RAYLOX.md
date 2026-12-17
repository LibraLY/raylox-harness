# Raylox Harness — fork notes

Raylox Harness is a branded, source-built fork of
[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) maintained under
[LibraLY/raylox-harness](https://github.com/LibraLY/raylox-harness). It is not affiliated
with or endorsed by DeepSeek.

## Fork baseline

- Upstream: `deepseek-ai/deepseek-harness`, branch `master`
- Baseline commit: `d87fa15ef2c744cab21b4684eb7bd3d882c36a39` (2026-12-16, package version `0.3.0-rc.3`)
- Branding branch: `raylox/branding`
- Local checkout: `E:\deepseek\raylox-harness-src`

The fork keeps the upstream MIT license, copyright notice, third-party notices and
asset provenance intact. "Raylox" artwork was supplied by the project owner and is not
an official DeepSeek asset.

## What is branded

- Electron product name `Raylox Harness`, executable and artifact basename `raylox-harness`.
- Application ID `cn.raylox.harness` in the local fork build configuration.
- Desktop menus, tray, welcome window, update/quit dialogs and installer resources.
- Desktop, installer, uninstaller and tray icons generated from the supplied
  rounded-square metallic R emblem.
- Web client sidebar mark/wordmark, blank-home mark, document title and the
  graphite / warm-silver / alabaster theme layer.
- User-facing product-name references in client copy and the desktop shell.
- Model-facing identity (`You are an AI agent powered by Raylox Harness.`), runtime
  diagnostics and SDK text, plus the Web PWA manifest, install icons and favicons.

Internal package names (`@deepseek-ai/*`), the `dsh` CLI command, protocol scheme
`dsh`, environment variables (`DSH_*`) and provider/service names are intentionally
unchanged so upstream packages, existing configuration and the DeepSeek API keep
working. Real DeepSeek account/model names are not replaced by Raylox names.

## Build on Windows (unsigned local preview)

Prerequisites follow upstream: Node.js 24.22.3 or newer 24.x, pnpm 11.28.5, Python,
PowerShell 7, Visual Studio C++ Build Tools, Windows SDK. The fork was installed with
the bundled Node 24.22.3 and pnpm 11.28.5.

```powershell
cd E:\deepseek\raylox-harness-src
pnpm install --frozen-lockfile
pnpm run package:desktop:win:x64:unsigned
```

The ignored `apps/desktop/.env.windows` selects `cn.raylox.harness` and the unsigned
test policy origin. It is a local build aid, not a release credential file. The
unsigned artifact is written under `apps/desktop/.desktop-build/targets/win-x64/`;
see the build output for the exact path.

### Verified local build

The `raylox/branding` branch was compiled and packaged on 2026-12-17. The resulting
installer metadata reports ProductName `Raylox Harness`, CompanyName
`Raylox Harness contributors`, ProductVersion `0.3.0-rc.3`; its Authenticode status
is `NotSigned`.

- Artifact: `E:\deepseek\raylox-harness-dist\raylox-harness-0.3.0-rc.3-win-x64-unsigned.exe`
- Size: 338,321,249 bytes (322.65 MiB)
- SHA-256: `236b90897be4066dfe53ef356f073a1ddfcf08e7400be5a673afa7e38cfd7aa2`
- Unpacked preview executable: `apps/desktop/.desktop-build/targets/win-x64/unsigned-artifacts/win-unpacked/Raylox Harness.exe`

When launching the unpacked build for visual inspection, copy `win-unpacked` to a short path
first (for example `E:\raylox-preview`). Electron's ASAR `openSync` path lookup failed for
the nested build-checkout path on this Windows host (`ENOENT ... not found in app.asar`)
although the same files extract correctly from the archive. Launched from
`E:\raylox-preview\Raylox Harness.exe` with an isolated `--user-data-dir` and `DSH_HOME`,
the window starts with title `Raylox Harness` and the desktop runtime serves its local Web UI.
The installer places the application in a short per-user install directory; installing it
over the existing DeepSeek Harness installation was intentionally not tested.

The build ran the complete source build plus desktop packaging: host/client
compilation and aggregate type checks, host/client/Web bundles, native addons, the
Computer Use animator and Windows helper, packaged runtime smoke checks (CLI plugin
operations, Host boot, Office skills, DOCX/XLSX/PPTX conversion and recalculation),
and electron-builder NSIS assembly with blockmap generation.

This is an **unsigned local test build**: Windows may show an unknown-publisher or
SmartScreen warning. There is no Raylox update feed, code-signing certificate or
production release pipeline yet. The test mandatory-update origin currently points
at the Raylox gateway used by the local profile and is not a production update
service. For a distributable build, configure signing and a real update origin
using upstream's desktop packaging guides. The upstream CUA animator restore emitted
`NU1903` advisories for `System.Text.Json` 11.0.0; those were not changed by this
branding fork.

The actual DeepSeek model providers and account services remain named DeepSeek.
Most standalone upstream documentation and the historical `.agents/notes` tree keep
their original DeepSeek Harness wording as upstream context; the fork notice and
these notes describe the Raylox build. The original installed profile plugin at
`E:\deepseek\raylox-harness` predates and is independent of the source build.

## Syncing upstream

The local git remotes are:

- `origin` → `https://github.com/LibraLY/raylox-harness.git`
- `upstream` → `https://github.com/deepseek-ai/deepseek-harness.git`

Fetch upstream and move the branding commit(s) onto the chosen upstream release.
Resolve conflicts in favor of upstream behavior and re-apply the brand-specific
files. Do not overwrite the upstream copyright, license or third-party notices.
Brand assets and desktop/i18n inputs are listed above; `branding/README.md` records
the artwork source and regeneration workflow.

## Rollback

The original reversible profile plugin is still available separately at
`E:\deepseek\raylox-harness` and can be disabled from DSH's plugin manager. It is
independent of this source fork; the source build does not depend on that plugin.
