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
- Desktop menus, tray, welcome window, update/quit dialogs, installer welcome artwork
  and uninstaller sidebar. The installer uses separate `installer/assets/brand*.png`
  images (light/dark, 1×/2×) and must be regenerated with
  `branding/generate-installer-brand.mjs` when the wordmark changes.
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

## Build on Windows (local preview)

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

The `raylox/branding` branch was compiled and packaged on 2026-12-17. The full
source build produced the unsigned intermediate under
`apps/desktop/.desktop-build/targets/win-x64/unsigned-artifacts/`; its installer
metadata reports ProductName `Raylox Harness`, CompanyName `Raylox Harness contributors`
and ProductVersion `0.3.0-rc.3`, with Authenticode status `NotSigned`. Only the
following local-dev-signed installer is a user-facing deliverable:

- Local dev-signed installer: `E:\deepseek\raylox-harness-dev-signed\raylox-harness-0.3.0-rc.3-win-x64-dev-signed.exe`
- Size: 313,476,944 bytes (298.95 MiB)
- SHA-256: `0dc6353362cc4bd4b8d70101f75c66ee245cd0ef02cc571e0d13b98e6d092693`
- Signature: `Valid`, signer `CN=Raylox Harness Development Code Signing, O=Raylox Harness Development, C=CN`, timestamped by DigiCert
- Unpacked preview executable: `apps/desktop/.desktop-build/targets/win-x64/unsigned-artifacts/win-unpacked/Raylox Harness.exe`

The earlier top-level unsigned copies were removed after dev-signed validation to
avoid delivery confusion; the unsigned intermediate remains in the ignored build output
directory for traceability. The dev-signed packaging signed all 231 PE files in the
unpacked application (178 newly signed plus 53 preserved valid third-party signatures)
and the installer/uninstaller/bootstrap PEs. The signed installer is trusted only on
this machine because its root is a locally installed development CA.

Artifacts created under `E:\deepseek` inherit that workspace's **Low Mandatory Level**
label on this Windows host. Launching a Low-labeled executable starts it at Low integrity:
Electron's ASAR reads can fail there, and the NSIS installers abort with `Error writing
temporary file. Make sure your temp folder is valid.` when writing their temp files to the
normal user temp folder. This is an integrity-label issue, not an installer defect or a
path-length limit. The deliverable directory `E:\deepseek\raylox-harness-dev-signed` was
set to Medium integrity with `icacls <dir> /setintegritylevel "(OI)(CI)M" /T`; the
installer then opened the `Raylox Harness 安装` UI from its original path. For the unpacked preview, launching
from `E:\raylox-preview` (outside the Low-labeled tree) with an isolated `--user-data-dir`
and `DSH_HOME` also works and shows the Raylox UI. Do not copy deliverables back under a
Low-labeled parent without resetting the label. The private signing directory is set to
High integrity.

Local-dev-signed build notes, certificate fingerprints, rebuild and removal steps: see
`E:\deepseek\raylox-signing\README.md`. The installer is signed by the local
`Raylox Harness Development Code Signing` certificate, not by a publicly trusted CA certificate.

### Coexistence with upstream DeepSeek Harness

The desktop entry isolates itself from an installed upstream app before any Electron
profile or Host operation: unless `--user-data-dir` is supplied it sets Electron
`userData` to `%APPDATA%\Raylox Harness` (not the upstream
`@deepseek-ai/dsh-desktop`), and unless `DSH_HOME` is supplied it sets the default
Harness home to `~/.raylox-harness` for both Electron and the Host. This prevents the
upstream single-instance lock and `~/.dsh/profiles/desktop` profile lock from blocking
Raylox. Explicit `--user-data-dir` and `DSH_HOME` overrides remain authoritative.
The installed copy at `D:\Raylox Harness` was updated with this build and launched
successfully while the original DeepSeek Harness remained open; both apps had live
windows. The installed app used `%APPDATA%\Raylox Harness` and
`~/.raylox-harness`, and all 232 installed PE files verified `Valid`. A first launch
against a fresh Raylox home shows onboarding/sign-in; data from the upstream `~/.dsh`
is intentionally not shared.

The packaged application name is `raylox-harness` (set via `extraMetadata.name`; the
source workspace package remains `@deepseek-ai/dsh-desktop`). This makes electron-builder
derive the fork's updater cache as `%LOCALAPPDATA%\raylox-harness-updater`, separate from
the upstream `@deepseek-aidsh-desktop-updater` cache.

Uninstall was verified with the installed `Uninstall Raylox Harness.exe /S /currentuser`
entry: it exited 0 and removed `D:\Raylox Harness`, the Desktop and Start Menu shortcuts,
the Raylox uninstall registry entry, `%APPDATA%\Raylox Harness` and Raylox's own
`%LOCALAPPDATA%\raylox-harness-updater` cache. The Raylox Harness home
`~/.raylox-harness` was retained. Upstream `%APPDATA%\@deepseek-ai\dsh-desktop`, the
upstream `%LOCALAPPDATA%\@deepseek-aidsh-desktop-updater` cache (only its own pending
files remain), the upstream uninstall entry and the running DeepSeek Harness were left
intact; `dsh://` was restored to the installed DeepSeek Harness executable. The two
cache separation checks were run across two uninstall/reinstall cycles. Reinstall to the
original chosen path `D:\Raylox Harness` succeeded with `/D=`, and the reinstalled app
launched alongside the original DeepSeek Harness again.

The installer welcome screen and uninstaller sidebar were also verified after replacing
the legacy `brand*.png` / `uninstaller-sidebar.png` assets with Raylox artwork. The
packaged installer opened with the R emblem and `Raylox HARNESS` wordmark; its
uninstaller opened with the branded sidebar; silent uninstall and `/D=` reinstall again
exited 0 and preserved the upstream data, cache and protocol.

The build ran the complete source build plus desktop packaging: host/client
compilation and aggregate type checks, host/client/Web bundles, native addons, the
Computer Use animator and Windows helper, packaged runtime smoke checks (CLI plugin
operations, Host boot, Office skills, DOCX/XLSX/PPTX conversion and recalculation),
and electron-builder NSIS assembly with blockmap generation.

This is a **local development-signed test build**: Windows on other machines may still
show an unknown-publisher or SmartScreen warning. There is no publicly trusted Raylox
code-signing certificate, production update feed or release pipeline yet. The test mandatory-update origin currently points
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
