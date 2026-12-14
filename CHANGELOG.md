# 0.1.0 development snapshot
Local password wallets, dynamic records and attachments, privacy profiles, environment and SSH tools, encrypted backups, configuration snapshots, tray and Quick Access. Unsigned and incomplete. No Windows or security certification. See IMPLEMENTATION-STATUS.md for gaps.

## Continuation
Coordinated wallet commits, guided setup, optional examples, RSA-OAEP unlock, installed Windows account integration, reusable templates, bulk organization, temporary privacy, timer limits, local password checks, expiry reminders and encrypted change history.

### P5
Encrypted profile revisions, project filtering, variable name search, structural dotenv edits, optional comment retention and missing-variable diagnostics. Fixed Windows line endings and PEM marker handling in CI.

## Unreleased — recovery workspace
- Added a Backups page, setup shortcut, local version summary and persistent wallet status.
- Added locked verification of encrypted backups and separated it from explicit restoration.
- Labeled startup progress for assistive technology and added reduced-motion-aware lighting.

## Unreleased — wallet management
- Added Wallets navigation and switching through the locked screen.
- Added authenticated wallet duplication with independent keys and a fresh audit history.

## Unreleased — workspace navigation
- Added session-only recent records and Quick Access ordering.
- Added offline help, shortcut status and a dedicated full-wallet import and export page.
- Added dashboard shortcuts and project counts.

## Unreleased — startup and accessibility
- Added a light theme logo, keyboard search shortcut and current page semantics.
- Added storage retry while locked and derived the splash version from Electron.

## Unreleased — compact desktop redesign
- Fitted setup and unlock windows, original splash artwork and a 10px grid.
- Added a local icon and color picker, rounded controls, gradient dividers and icon-based theme switching.
- Replaced large variable cards with compact key/value rows and contextual actions.

## Unreleased — local development builds
- Added a Windows double-click build launcher, local checks and SHA-256 output.
- Changed the hosted workflow to manual dispatch on this branch.

## Veyra
The public app name is now Veyra by Auroras Technologies. Windows builds use Veyra-Setup-x64.exe and Veyra-Portable-x64.exe. Existing storage locations, app ID and cryptographic identifiers remain unchanged.

## Veyra appearance
Soft pink and violet gradients and localized highlights in both themes. Refreshed onboarding and overview screenshots.

## Veyra renderer upgrade

- Added Angular layouts for SSH configuration, hosts snapshots, Security, Settings, Recently Used, Quick Access and Help.
- Restored editable address and directive fields. Removed unrelated environment variable controls from the configuration editors.
- Routed tray privacy changes through the same authorization path as the toolbar.
- Consolidated Angular registration and Tailwind utilities in the main renderer entry point.
