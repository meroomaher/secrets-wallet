# Traceability
IDs use the numbered master specification. Each section groups its subrequirements. Partial means the listed subset exists. Unlisted subfeatures are open. Verification is limited to the test scopes below. No phase has native Windows acceptance. Source names omit .js. C, R, T and B denote tests/crypto.test.js, records.test.js, tools.test.js and recovery.test.js respectively. E is tests/desktop.js. W is the unexecuted manual Windows checklist in TESTING.md.

|ID|Phase|State and scope|Sources|Automation|Manual proof and open work|
|---|---|---|---|---|---|
|01|P0|Partial, local branch|AGENTS.md|Git checks|Feature branch push confirmed|
|02|P0|Partial, offline desktop|main|E|Disconnected Windows run|
|03|P0|Partial, modular JS|ARCHITECTURE.md|npm run check|Split main and UI controllers further|
|04|P0|Partial, documentation and commits|*.md|git bundle verify|Review against feature/offline-vault|
|05|P1|Partial, Veyra branding, ICO, grid, Lucide picker and theme toggle|ui/icons, desktop.css, ICONS.md|E|DPI and installer art|
|06|P1|Partial, versioned startup, storage retry and generated splash artwork|main, preload, ui/app, ui/index.html|E startup|Verify slow start and screen reader|
|07|P1|Partial, compact auto-sized setup with icon picker, storage selection, fictional records, retention and backup routing|ui/app, records, locations|R E locations.test|Verify removable storage on Windows. Advanced recovery missing|
|08|P1|Partial, sidebar routes, help, transfer, recent activity and wallet switching|ui/app|E|Ctrl+K and route tested. Check high DPI and screen readers|
|09|P3|Partial, managed and portable folders, rename, switch, duplicate and restore copy|main, wallets, ui/app, history, locations, storage|E B wallets.test locations.test storage.test|Move, delete and cross-wallet operations missing|
|10|P3|Partial, compact field rows, trash, files|records, ui/app|R B E|Test binary export and editing. Multiline masked editing pending|
|11|P3|Partial, built-in and saved templates|ui/app|E generic|Verify all built-ins and removal|
|12|P3|Partial, tags, collections, favorites and session recents|records, ui/app|R E|Slash paths, grid and bulk tag or move added. Bulk export missing|
|13|P3|Partial, active-wallet metadata|ui/app|E title|Variable name search added. Optional value search missing|
|14|P2|Partial, AUR1 and rotation|crypto, derive, storage|C B storage.test.js|External review, migration, Windows contention and power loss|
|15.1|P2|Partial, password and change|crypto, main|C E|Length-only feedback, no recovery factors|
|15.2|P2|Absent, PIN|—|—|Require device protection and retry policy|
|15.3|P2|Partial, optional Windows account unlock|account, main|account.test.js, E Windows runner passed|Hello unavailable, manual account isolation checks pending|
|15.4|P2|Partial, RSA-OAEP private unlock and rewrap|asymmetric, crypto, storage|C E|Verify RSA-4096, native ACLs and independent review|
|15.5|P2|Partial, AVK1|factors, main|C E|Native picker and key-file-only recovery|
|15.6|P2|Partial, password plus key file|factors|C E|No device combinations|
|16|P4|Partial, five policies|records, main, ui/app|R E all five, privacy.test.js|Native session lock, full-duration exercise|
|17|P4|Partial, guarded clipboard|main|E readback|Test Windows clipboard history and racing writers|
|18|P5|Partial, collapsible raw editor and 32px variable rows with context menus|studio, ui/env, ui/app|studio.test.js T E|Encrypted history and project filtering tested. Per-variable descriptions pending|
|19|P5|Partial, lexical differences and selective merge|ui/env, ui/app|T|Presence checks added. Schema and batch conflict UI pending|
|20|P5|Partial, blank values and preview|ui/env|T|Comment review opt-in. Approved value retention pending|
|21|P6|Partial, explicit text references|links, ui/app|T|Manual link flows, dependency mapping missing|
|22|P7|Partial, Ed25519 and RSA, private key import|ssh|T E Ed25519|Verify RSA and PEM. No passphrase management or associations|
|23|P7|Absent, managed deployment|—|—|W ACL and backup tests required|
|24|P8|Partial, SSH snapshot editing and diff|ui/config, ui/app|T|No client launch or system apply|
|25|P8|Partial, hosts snapshot editing and diff|ui/config, ui/app|T|No elevation, system apply or DNS flush|
|26|P6|Partial, password, UUID and encoded bytes|records|R|Missing passphrases, policy controls and connection builder|
|27|P9|Partial, transfer page, encrypted copies, JSON and field exports|ui/app, main, crypto|E B|No selective merge, JSON input, CSV, ZIP or recipient encryption|
|28|P9|Partial, version inventory, locked verification and restore|history, main|B E|External scheduling and recovery factors missing|
|29|P1|Partial, dashboard shortcuts, project count, expiry, versions and recent records|ui/app|E|Local versions shown. External backup tracking missing|
|30|P4|Partial, local password review and change history|audit, ui/app|audit.test.js, E|Limited heuristic and history coverage, no key export reminders|
|31|P10|Unverified, tray menu and three states|main, ui/*.png|E startup|W actual notification area|
|32|P10|Partial, close choices and exit|main|E quit|W close and minimize paths|
|33|P10|Partial, installed startup opt-in|main|—|W uninstall cleanup and portable startup unavailable|
|34|P10|Partial, floating reuse of window with recent ordering|main, ui/app|E route and Enter|W global invocation, restoration and focus|
|35|P10|Partial, fixed accelerators|main|E startup|W conflicts, no customization|
|36|P10|Partial, theme and behavior|main, ui/app|E|No localization, density or advanced preferences|
|37|P11|Partial, IPC gates, CSP and sandbox preferences|main, preload, ui/index.html|E locked denial|Independent review, injection and production sandbox tests|
|38|P11|Partial, snapshots and metadata scan|tests/bench, crypto|C B benchmark|No tail latency, cancellation or RSS tests|
|39|P12|Partial, Windows local launcher and packaging|Build-Windows.cmd, scripts/build-local, package.json|local-build.test.js|W both binaries|
|40|P12|Partial, manual release strategy|BUILD-AND-RELEASE.md|—|Unsigned, no auto-update|
|41|P11|Partial, unit, recovery and GUI|tests|C R T B E|W plus adverse cases|
|42|P12|Partial, manual-only hosted workflow and local builds|.github/workflows/verify.yml|Hosted Linux and Windows tests|Manual dispatch only on updated branches|
|43–44|P0–12|Partial, local increments|ROADMAP.md, Git history|Local suite|No phase PRs or full acceptance|
|45|P11|Open, release acceptance|TESTING.md|E subset|All missing capabilities and W|
|46|P12|Partial delivery report|IMPLEMENTATION-STATUS.md|Archive checks|Windows and external review blocked|
|47|P0|Implemented, inspected empty remote and initialized locally|Git history|Git status|Reconcile future remote changes|
|5,36|P1|Partial Angular theme migration|src/renderer/theme.ts|tests/desktop.js|Compare setup and overview at Windows DPI settings. Remaining screens use JS.|
|29|P1|Angular overview, partial migration|src/renderer/overview.ts and ui/app.js|tests/desktop.js|Check empty state, expiration and Windows scaling|
|8|P1|Angular sidebar, JS routing|src/renderer/sidebar.ts and ui/app.js|tests/desktop.js|Verify all destinations and Windows scaling|
|8,13,16|P1|Angular toolbar and search input, JS policy and filtering|src/renderer/toolbar.ts and ui/app.js|tests/desktop.js|Check Windows scaling, temporary profiles and quick access|
|7,15|P1|Angular setup and unlock UI, existing authentication adapter|src/renderer/setup.ts and ui/app.js|tests/desktop.js|Verify alternative factors, portable storage and Windows startup|
|10,12,13|P3|Angular record browser, JS detail and editor|src/renderer/browser.ts and ui/app.js|tests/desktop.js|Check large lists, bulk tags and Windows scaling|
|10,11,16|P3|Angular detail and editor layouts, native field controls|src/renderer/record.ts and ui/app.js|tests/desktop.js|Check restrictive profiles, attachment export and native Windows rendering|
|9,27,28|P9|Angular wallet, backup and transfer layouts|src/renderer/wallets.ts and ui/app.js|tests/desktop.js|Windows switching and full restore|
|18–21|P5|Angular Studio layout with native editor controls|src/renderer/studio.ts and ui/app.js|tests/desktop.js|Compare, history, links and scaling|
|22,26|P6–P7|Angular generation and key forms|src/renderer/generators.ts and ui/app.js|tests/desktop.js|Key import and Windows verification|
|24,25|P8|Angular snapshot editors, no live apply|src/renderer/configuration.ts, ui/config.js|tests/desktop.js and parser fixtures|Review large files, Windows line endings and unsupported directives|
|16,30,36|P4|Angular security and preferences, shared tray and toolbar profile changes|src/renderer/security.ts, src/renderer/preferences.ts, ui/app.js|tests/desktop.js|Verify Windows account controls and OS startup|
|8,34|P10|Angular activity, Quick Access, help and renderer registration|src/renderer/activity.ts, src/renderer/preferences.ts, src/renderer/main.ts|tests/desktop.js|Verify real global hotkeys, focus return and high DPI|
