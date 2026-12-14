# Architecture
One Electron main process owns one unlocked wallet. BrowserWindow loads local HTML, CSS and JavaScript from an explicit allowlist. A sandboxed preload presents named capabilities. IPC handlers validate the frame, operation, active session, inputs and applicable authorization. Mutating requests serialize. Lock increments an epoch to invalidate in-flight authentication. Main manages native dialogs, menus, clipboard, startup and window behavior. Quick Access temporarily floats the same window.

Wallet files live under Electron userData as UUID.aurvault. Only application appearance and window preferences live in preferences.json. Packaged portable runs use AurorasData beside the launcher when Electron Builder supplies PORTABLE_EXECUTABLE_DIR. Optional Windows account access lives outside the portable wallet. Storage is a bounded encrypted snapshot with inline base64 files, verified before parsing. See SECURITY.md for byte layout. An optional pre-write history retains encrypted snapshots. Restore creates an independent key. Unsupported magic is rejected. Future versions must read legacy wallets into validated memory, re-encrypt to a new file and verify before any switch.

records.js validates mutations and constructs redacted views. Search scans authorized metadata in memory. ui/env.js handles the dotenv dialect and links.js resolves explicitly marked references only at copy or export. ui/config.js treats SSH and hosts files as inert text. ssh.js serializes Node-generated key pairs via sshpk. No subprocess, shell, client connection, network service or elevated helper is required.

storage.js takes a short SQLite writer lock before rereading the current ciphertext, checking the expected digest, preserving history and replacing the file. Password rewrap uses that same checked read. The empty writer.sqlite carries no application data. Contention fails immediately and process exit releases the lock.

asymmetric.js handles AVR1 RSA-OAEP envelopes, account.js handles optional installed Windows account access and privacy.js enforces session and timer policy. audit.js records allowlisted content changes and checks passwords locally. Header-only rewrap preserves payload bytes. An enrolled Windows account triggers a full key replacement on authentication change.

studio.js handles profile validation, retention and scoped reads. Project paths reuse the existing collection field. The renderer receives version IDs and timestamps, never history bodies in a normal view. The main process computes searchable variable names in memory. The profile ID and dotenv field ID survive edits and restoration. The existing 16 MiB snapshot cap includes history.

## Wallet locations
The main process holds one optional session-only root selected by native dialog while locked. Preferences remain in userData. Wallets, the empty SQLite writer lock and encrypted revisions follow the active root. SQLite uses an in-memory rollback journal for its empty transaction to avoid sidecar files. Snapshot durability still depends on atomic file replacement. The main process checks the directory marker on storage access and once per second while unlocked. A failed poll locks the session.

## Recovery workspace
The main process adds a summary of local pre-change versions to each session view. The summary includes a count and at most 30 timestamps, or null on a directory error. It refreshes on session updates. No backup paths or external backup ledger are stored. The locked verifyBackup IPC operation shares the native picker, size bounds, authenticated decoding and record validation with restore. It discards the decoded key and returns a boolean before the session or persistence path.

## Wallet management
The active name opens Wallets. Lock carries a single destination through renderer reload in main-process memory. The first list response consumes it. The renderer selects only IDs present in the active folder. Destination selection grants no authentication. Create and restore use the same locked setup paths as startup.

wallets.js creates a validated snapshot under a new UUID and data key after main-process portable reauthentication. The original stays open. Record and field identifiers are scoped to each wallet, preserving local references. Only encrypted payload data is copied. Audit starts at wallet creation for compatibility with the existing event vocabulary. The main process checks the lock epoch again before synchronous atomic persistence.

## Workspace navigation
The renderer tracks up to 30 unique record IDs per unlocked session. Opening a live record or successfully copying from Quick Access promotes its ID. Views resolve IDs against current non-trashed records. The list is never serialized. Quick Access ranks recent matches first, then favorites and modification time. The transfer page and Security share the export controls and the existing main-process policy checks. No new IPC capability is required.

## Startup and keyboard access
Electron passes its public application version to the sandboxed preload at launch. Only the version string crosses the bridge. The renderer loads one of two allowlisted local SVG marks after reading the theme. Initialization failures present a retry action using the original list request. Retry does not change the selected root, credentials or lock state.

## Desktop interface
The locked renderer measures its current form and requests a 484 DIP content window. The main process validates the request, clamps its height to the display work area and refuses resizing from an unlocked session or Quick Access. Unlock expands the normal workspace. Artwork decodes locally before first visible initialization. There is no timer holding the splash open.

The shell loads ui/desktop.css after the existing base styles. A static subset of Lucide icon nodes is built into ui/icons.js, with the license alongside it. Wallets can carry an encrypted optional badge name and palette index. Legacy symbol wallets remain readable. Variable and field actions use native popovers and inline 32px rows.

## Renderer integration

Angular 21 standalone components in src/renderer own screen layouts. main.ts creates one Angular application and registers the custom elements. page.ts manages component lifetime and pending actions for shared page types. Native controls in controls.ts keep existing credential editors and workflow adapters in ui/app.js connected without duplicating passwords in Angular form state. The app still uses JavaScript for shell coordination, authentication calls, data adapters, and selected field editors. A full conversion of the Electron and storage layers to TypeScript is outside this renderer change.

The toolbar and tray share the same profile-change function. The main process enforces reauthentication. Quick Access receives metadata and field IDs only. Opening a result resolves the current record, and copying goes through the authorized main-process operation. Configuration editors use local fixture or user-selected files and store encrypted snapshots only.

Angular templates compile ahead of time and the linker runs during bundling. src/renderer/main.css explicitly lists Tailwind utilities without Preflight so unrelated TypeScript identifiers cannot generate conflicting CSS. The pre-existing design rules live in ui/style.css and ui/desktop.css. Only generated/main.js and generated/main.css are added to the renderer asset allowlist for the Angular build.

Run npm run build:ui after source changes when launching Electron directly. npm start, npm run desktop, npm run build:local and npm run pack:win compile automatically. Generated files in ui/generated are local build outputs. Baseline images live in docs/screenshots.
