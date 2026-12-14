# Verification
Run the commands in BUILD-AND-RELEASE.md. Unit and integration tests use synthetic data. tests/desktop.js launches an isolated profile, uses native-dialog replacements for temporary backup files and writes two fictional dashboard images. It writes to the system clipboard and registers global shortcuts. Use a disposable desktop, never an active session with private information. Run node tests/bench.js for a single-run microbenchmark. Test failures may leave temporary test profiles.

## Windows 11 manual gate
- Install as a standard user. Verify shortcut options, scaling at 100–200%, keyboard focus, system theme, reduced motion, contrast and screen-reader labels.
- Verify startup opt-in, sign out, start locked, disable registration and uninstall. Confirm no leftover registration and preserved wallets. Repeat on Windows 10 before claiming compatibility.
- Check tray states, restore, hide, close choices, shortcut collisions, Quick Access focus, suspend, session lock and full process exit.
- Exercise two wallets, incorrect passwords, failed writes, power interruption, tamper, recovery, old-password snapshots, large files, removable storage and clipboard changes in another app.
- Launch portable from writable USB without admin, move between machines and check self-contained data. Verify both editions read each other's backups.
- Check full installer hash and dependency provenance. Test system SSH deployment, elevation and hosts rollback only in a disposable VM after implementation. Never automate against real hosts files.

On Windows the desktop test requests enrollment through real Electron safeStorage. File and confirmation dialogs are substituted for fixtures. Manually check warnings, cancellation, unavailable storage, account isolation, Windows ACLs and local writer contention. Playwright does not establish sandbox enforcement.

Run node scripts/scan.js against the tracked checkout. Unit tests cover isolated parser markers, secret patterns, redacted profile history, malformed assignments, required keys, example sanitization and visual edits. Desktop screenshots now include docs/screenshots/studio.png with fictional data only.

## Storage selection
Run tests/locations.test.js and the packaged desktop suite. For Windows, select a private NTFS directory via the real picker, cancel and retry, create and edit a synthetic wallet, check revisions on that volume and verify account enrollment is absent. Lock and eject, reconnect with another drive letter, reopen and verify the record. Confirm restart selects application data. Verify junction refusal and test disconnect on disposable media only.

## Recovery workspace
The desktop test checks opt-in setup, dashboard routing, version inventory, password rejection, successful verification without new wallet files or access to locked operations, and explicit restore. On Windows, also test the real picker with canceled selection, unplugged media and historical portable key files. Confirm the status bar remains readable at high DPI and when collapsed. Check loading announcements with a screen reader and reduced motion.

## Wallet management
tests/wallets.test.js checks new key material, unchanged source records, preserved identifiers, independent audit, key derivation interrupted by locking, name checks and Maximum Privacy. tests/desktop.js exercises the title-bar wallet button, portable duplication, wrong credentials, locked denial, switching, creation and import routes. Manually repeat with a real Windows picker and removable storage, combined factors, RSA and account-enrolled wallets. Confirm the copy has no account enrollment and that changing its authentication leaves the original accessible.

## Workspace navigation
The desktop test selects the server template, creates a record through Help, checks session recents and clearing, decrypts an exported copy with alternate protection and verifies that Maximum Privacy hides exports. Repeat with keyboard navigation at minimum window size and Windows high DPI. Check conflict labels against shortcuts held by other software. Exercise native file picker cancellation and verify that only a confirmed plaintext export creates a file.

## Startup and accessibility
The desktop suite checks the public version against Electron, brand icon in both themes, navigation landmark, current route, Ctrl+K focus and repeated storage checks after simulated removal and reconnection. On Windows check the splash at 150% and 200% display scaling, keyboard traversal, focus outlines, reduced motion, Narrator announcements and physical media reconnection. Do not infer full accessibility from DOM assertions.

## Desktop redesign
The Electron test checks setup height, palette and icon selection, existing wallet updates, theme buttons, 32px rows, duplicate, rename, remove and link actions. The core tests reject invalid badge names, extra attributes and palette values. Review docs/screenshots/wizard.png, docs/screenshots/picker.png, docs/screenshots/dashboard.png, docs/screenshots/light.png and docs/screenshots/studio.png. Manually check mixed-DPI monitors, touch targets, reduced motion, keyboard popover dismissal and narrator output on Windows.

## Local build
Use BUILD-AND-RELEASE.md. The local build stops on failed checks and isolates screenshots. Confirm on Windows x64 that the extracted ZIP builds from a path containing spaces, the two executables match SHA256SUMS.txt, and a failed check prevents packaging. Tests use a temporary user profile and replace the system clipboard.

## Renderer upgrade regression checks

Run `npm run desktop` in an isolated desktop session. The suite uses temporary wallet data and writes fictional screenshots under docs/screenshots in its working directory. The configuration checks enter a documentation-only address and a fictional SSH host in memory. They never select live system files. The test sends navigation events for Quick Access and tray privacy changes, then verifies masking after returning to Standard. Test actual tray clicks, global keys, focus return, Windows enrollment, startup, and scaling separately on Windows.
