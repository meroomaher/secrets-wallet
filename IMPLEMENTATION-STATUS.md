# Veyra 0.1.0 • interim delivery
**Development build for fictional fixtures only. Final acceptance is open.** Auroras Technologies · auroras.ae

## Delivery state
The original 22 commits were pushed to feature/offline-vault. The startup accessibility branch builds on feature/workspace-navigation (PR #6). P1–P12 have open acceptance gates. No merge or production release is authorized.

## Implemented and exercised
Linux Electron with a sandbox-configured renderer, typed checks on selected JavaScript modules, a bounded authenticated snapshot store and a worker for password derivation. The packaged Playwright run exercised setup, password and combined-factor create and unlock, records, masking and reveal, clipboard readback, search, environment creation, Ed25519 generation, theme selection, preferences, Trusted Workspace, Quick Access routing and keyboard selection, encrypted backup and restore as a separate wallet, and locked IPC denial. Navigation for Quick Access was injected, and file dialogs were replaced with temporary test paths. Playwright launches Electron with test flags including no-sandbox in this environment. This does not verify OS sandbox enforcement.

![Dark dashboard with fictional records](docs/screenshots/dashboard.png)
![Light dashboard with fictional records](docs/screenshots/light.png)

## Implemented with limited verification
Native policy transitions, authentication changes, key-file-only operation, rotation, text and binary fields, linked dotenv generation, environment diff, configuration snapshots, per-change backups, SSH import, RSA, generators, export prompts, tray, close and startup handling. Core tests cover selected functions separately. Manual Windows installer, portable and operating-system integration checks remain open.

## Results
Local unit and integration suite passed 27 tests. Prettier and syntax checks passed. Selected module TypeScript checking passed. Linux directory packaging and packaged desktop smoke passed. Development checks initially caught unsupported native Argon2 and asynchronous clipboard handling. Both were fixed and retested. Production npm audit reported zero known vulnerabilities. Full audit still reported ten moderate findings in the glob build dependency chain after tar and minimatch updates. Do not dismiss these or assume an audit is a security review. No independent cryptographic, penetration, accessibility or platform certification.

Single sample per fixture using Node 24.22.3 in Linux. Encode includes JSON and GCM. Open includes worker startup, Argon2id, GCM, validation and redaction. Scan is a metadata filter. No disk, UI rendering, IPC, RSS or percentile measurements. See tests/bench.js.

|Records or file|Bytes|Encode ms|Open ms|Scan ms|
|---|---:|---:|---:|---:|
| 100 | 32436 | 0.8 | 534.0 | 1.6 |
| 1000 | 324036 | 2.9 | 343.3 | 1.9 |
| 10000 | 3249036 | 30.6 | 447.3 | 7.5 |
| attachment | 2796683 | 9.0 | 391.9 | 0.0 |

## Resume
Read SECURITY.md and THREAT-MODEL.md. Check the latest merged main and open review branches on GitHub, then follow BUILD-AND-RELEASE.md. Keep changes on review branches.

Continue with the open Windows authentication gates and P5–P9 gaps in the matrix. Implement native key deployment and privileged hosts changes only with Windows fixtures and ACL review. Complete P10–P11 Windows checks and run P12 through a Windows runner. Expected outputs if successful are dist/AurorasVault-Setup-x64.exe and dist/AurorasVault-Portable-x64.exe. The local Linux directory build is for testing on a compatible graphical Linux system only.

## Continuation
Storage serialization and the guided onboarding increment passed local checks. The Linux Electron test includes demo creation, combined-factor reopen and sidebar toggling. Native Windows behavior remains unverified.

The packaged Linux test changed a combined-factor wallet to RSA-3072 and reopened it. Tests also cover backward rewrap, tamper, mismatched RSA and unsupported signing key rejection.

Installed Windows account enrollment, unlock and revocation passed the Windows runner Electron test with fixture dialogs. Manual verification of prompts, other users and ACLs remains open. PIN and Windows Hello are absent.

P3 packaged Linux checks passed template creation without value carryover, reveal and hide all, bulk move, parent filtering and grid layout. Initial selectors for the template and collection were corrected after timeouts and ambiguity.

P4 temporary trust is main-process session state only. Timer overrides are encrypted. The packaged Linux workflow covered all five levels, temporary access ending on lock, reauthentication, blocked Maximum controls and preserving a changed clipboard. The full suite passed 22 core tests at this checkpoint.

## Previous local verification
All 23 core tests passed. Format, syntax, selected type checks and packaged Linux desktop test passed including all five profiles, replacement clipboard preservation, temporary trust ending on lock, local security review, expiration reminders, RSA migration and uncaught renderer error checks. Two earlier GUI assertions failed on the template accessible name and ambiguous collection text. Both were fixed and rerun. The audit numbers above are from the earlier dependency scan. No dependency versions were changed in this increment.



## Hosted verification
The original push reached GitHub. Run 49109155330 failed Windows formatting and Linux secret detection. Checkout line endings are now pinned to LF. A filename-only scanner handles the isolated PEM parser constant and rejects raw markers and token fixtures.

## Environment Studio
All 27 local core tests and the expanded Linux Electron workflow passed. The workflow edits a profile, checks required names, previews a sanitized example, restores earlier content, adds a variable and saves the result. The initial CI repair passed Ubuntu and both Windows test steps in run 49109436006. See Actions for the current packaging status.

![Environment Studio with fictional values](docs/screenshots/studio.png)

## Portable storage increment on feature/portable-wallets
Based on feature/environment-history. P1 and P3 remain partial. The Linux packaged desktop test created and reopened an external wallet, checked account enrollment denial, simulated folder removal by renaming the directory and returned to application data. The picker was stubbed. Physical USB removal and native Windows picker behavior remain unverified. A first run failed the concurrent writer test because the new sidecar guard also rejected SQLite's own temporary journal. Switching the empty lock transaction to memory journaling restored the lock test.

![Portable folder setup with a temporary fixture](docs/screenshots/portable.png)

Local validation passed 30 core tests, formatting and syntax checks, selected-module type checking, the tracked-file secret scan and the packaged Linux desktop flow.

## Recovery workspace on feature/recovery-workspace
Resume this branch after feature/portable-wallets. P1 and P9 remain partial. The prior commit c86a67b passed both hosted jobs in run 49111371401. The local suite now includes 31 passing tests, including version inventory on empty, oversized and inaccessible histories. Formatting, syntax, selected type checks and the packaged Linux Electron workflow passed with fictional records and stubbed file dialogs. Verification rejected a wrong password and accepted the original while keeping the wallet locked and the wallet file list unchanged. A separate restore recovered the fixture.

The overview and status bar display local inventory only. Manual Windows picker, real removable media, high DPI and assistive technology tests are pending. No independent recovery credential or external schedule was introduced.

![Recovery workspace with fictional data](docs/screenshots/recovery.png)

## Wallet management on feature/wallet-management
Base ab5d1b5 includes portable storage and recovery. P1 and P3 remain partial. The local 33-test suite, selected JavaScript type checks including wallets.js, lint and packaged Linux Electron tests passed. The desktop fixture exercised incorrect password rejection, duplication, lock and switch, locked create and import routes, and Maximum Privacy denial. The screenshot uses a temporary directory and synthetic wallet.

![Wallet management with fictional data](docs/screenshots/wallets.png)

Manual Windows device and authentication checks are pending. This increment does not move records between wallets or delete wallets. A full duplicate shares portable factors until the user changes them. Resume with ROADMAP.md and the numbered matrix.

## Workspace navigation on feature/workspace-navigation
The merged base e67891c matched the wallet management checkout. The 33 core tests passed before and after the changes. The first desktop run exposed an incorrect return to Help after saving a record. The second run expected an overview record while still on the transfer page. Routing new records through the creation screen and explicitly returning to Overview in the privacy test fixed these failures. The packaged Linux desktop workflow then passed, including alternate-password encrypted export and verification, session activity clearing and Maximum Privacy controls.

P1 remains partial. Recent activity is deliberately scoped to a single unlock. The transfer page reuses full-wallet operations. JSON import, selective merging, release licensing, native accessibility review and P2 device protection remain open. Continue from ROADMAP.md and REQUIREMENTS.md.

## Startup and keyboard access
Commit 31ba017 passed Linux and Windows push CI in run 49116627515. The subsequent startup increment passed 33 core tests, lint, selected module type checks and the packaged Linux desktop test. The fixture retried while the directory was absent, restored the same directory, retried again and returned to the locked wallet picker. Physical drive removal, Windows Narrator and high-DPI testing remain manual. See docs/screenshots/light.png for the refreshed light theme fixture.

## Desktop redesign on feature/desktop-redesign
Based on 8f70e75. Local validation passed 34 core tests, formatting and syntax checks, selected type checks and packaged Linux Electron. The desktop flow checked form fitting, searchable icons, existing wallet updates, theme controls, row height, contextual rename, link, duplicate and removal. Physical DPI changes, touch behavior, screen readers and visual review on Windows remain pending. See ICONS.md for the bundled set and USER-GUIDE.md for controls.

![Fitted setup](docs/screenshots/wizard.png)
![Wallet color and icon selection](docs/screenshots/picker.png)

## Local build on feature/local-build
The desktop redesign is included. npm run build:local passed on Linux using the existing locked dependencies and Electron installation, with lint, selected type checks, 35 core tests, local source scan, isolated desktop test and Linux directory packaging. The Windows batch file, Windows packaging and installed executables require native validation. The branch uses manual-only Actions. Other refs may still trigger hosted workflows.

## Veyra brand update
One Linux Electron startup smoke test checked the title, loaded logo and isolated profile. Earlier screenshots except docs/screenshots/wizard.png show the previous branding. Native Windows upgrade and packaging are unverified.

## Veyra renderer migration — partial

Theme switcher migrated to strict TypeScript, Angular and Tailwind utilities. Linux Electron smoke check with fictional data exercised dark, light and system selection. ImageMagick AE reported zero changed pixels for setup and both overview baselines. Other screens remain JavaScript. Windows packaging and the full desktop suite still need verification for this change.

## Overview migration

Angular now renders overview counts, shortcuts, backup status, expiration alerts and recent lists. The JS adapter passes display metadata and resolves record IDs against live records. Linux Electron smoke checked six shortcuts, All secrets navigation and return. Dark and light overview screenshots matched the original baselines exactly. Full desktop and Windows checks pending.

## Sidebar migration

Angular renders the 18 destinations and active state on the native aside. The JS shell still owns routing and collapse state. Linux Electron smoke verified button count, Enter and Space collapse and expand, Favorites and Overview navigation, Ctrl+K focus and zero pixel differences for both dashboard themes. Full desktop suite and Windows validation pending.

## Toolbar migration

Angular renders the active wallet button, navigation toggle, privacy selector, lock, search and new secret controls. The JS adapter retains authorization and record filtering. Linux Electron smoke verified wallet management, Ctrl+K and filtering, collapse, canceled downgrade, High Privacy and lock. Both overview themes matched baseline pixels. Full desktop and Windows runs pending.

## Setup and unlock migration

Angular renders the four-step wizard, unlock, restore and unavailable-storage layouts. Native controls stay with the existing authentication and storage adapter. The component clears password inputs on teardown. Linux Electron smoke verified matching-password validation, Back, creation, lock, switching to restore and back, wrong password rejection and Enter to unlock. The initial wizard matched the fictional baseline pixel for pixel. Backup restoration, Windows account unlock and unavailable storage were not exercised in this run.

## Record browser migration

Angular handles scoped lists, ranking, filters, list/grid rendering, 50-item pages and bulk selection. The adapter passes record metadata and searchable names only. Linux Electron smoke verified favorites, nested collection move and filter, grid, trash and restore, metadata search with Trusted Workspace enabled, environment variable names and the SSH list. Unit suite 35/35. Large-list paging, full desktop suite and native Windows checks pending. Detail and editor remain JavaScript.

## Record detail and editor

Angular renders the layouts, templates, action buttons and metadata form structure. Native controls still handle individual field actions and values. Teardown clears editor field copies, detaches controls and cancels reveal timers. Linux Electron with fictional data verified creation, field movement, masking, individual and bulk reveals, clipboard, empty template values, attachment retention across edit, unchanged secret retention, trash and restore. Full desktop and Windows runs remain pending.

## Wallet, Studio and generator layouts

Six Angular layouts share a typed page lifecycle. Native authentication controls, dotenv editing, comparison, and privileged operations remain in their existing adapters. Generator save uses the algorithm selected at generation time and clears displayed results on teardown.

Linux Electron checks covered icon save, generating hex and changing the selector before saving to the editor, raw and visual dotenv editing, sanitized preview, environment save, Ed25519 generation, encrypted backup and export, restore entry and backup verification. An initial backup test incorrectly targeted protected application storage. Repeating with an independent temporary directory passed. Unit suite 35/35. Full desktop, visual parity, actual restore, SSH import and Windows verification remain pending for this batch.

## Final renderer layout batch

The configuration snapshot editors, Security, Settings, Recently Used, Quick Access and Help now use Angular components. src/renderer/main.ts registers the screens. The JavaScript adapter retains native security controls, IPC and navigation. The shared privacy handler fixes the obsolete tray change listener. Configuration editing now displays both keys and values and does not reference Environment Studio controls.

Build, lint, type checks, source scan and 35 unit tests passed on Linux. Actual tray clicks, native Windows verification, packaging and security review remain separate release gates.
