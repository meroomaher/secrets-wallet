# Build and release

## Windows 11 x64

1. Install Node.js 24 LTS for Windows x64 from https://nodejs.org/en/download using the MSI with npm and PATH enabled. The development baseline is Node 24.22.3 and npm 11.19.1.
2. Extract the entire project ZIP to a new folder in your user directory. Keep wallets and real secrets outside the build tree. Close running copies of Auroras Vault and save your clipboard contents. The desktop tests replace the clipboard and temporarily register global shortcuts.
3. Double-click **Build-Windows.cmd** in the folder containing package.json. Use your normal Windows account and leave the test windows alone. The script reinstalls locked dependencies under node_modules, downloads Electron, checks code, runs unit and integration tests, scans sources, runs the desktop workflow with synthetic fixtures, and packages unsigned builds. No Git installation or GitHub sign-in is required.
4. Wait for **Build complete**. Explorer opens dist containing AurorasVault-Setup-x64.exe, AurorasVault-Portable-x64.exe and SHA256SUMS.txt. Use one edition at a time. Treat these as development builds for fictional data only. A checksum detects file changes and does not certify the publisher.

The build needs internet for dependencies and packaging tools. Normal app use is offline. If an error appears, stop and check the first error in the console. Avoid stale files in dist. No release is published. Do not disable Windows security protections to run unsigned software.

For code-only changes after initial installation, run `npm run build:local` again in a terminal. For a new archive or changed dependencies, repeat the full script. Run `npm start` to open the development app.

## Linux development

Use Node 24 and a graphical session or Xvfb. From the project root run

```sh
npm ci --ignore-scripts --include=dev
node node_modules/electron/install.js
npm run build:local
```

The output is dist/linux-unpacked. Local desktop test screenshots are isolated under dist/desktop-test-* on both platforms. The local source scanner excludes node_modules, dist and .git. Keep the build folder private.

## Release gates

Run `npm audit --omit=dev` and `npm audit --audit-level=high` when reviewing dependencies. Verify installer, uninstall, permissions, startup and portable data placement in disposable Windows VMs. Review security and signing before distributing. Preserve wallet data through upgrades.

The workflow in .github/workflows/verify.yml on this branch uses manual workflow_dispatch only. Older branches retain their own triggers until updated. A manual Actions run may incur charges. No hosted runner is required for local builds. Never publish automatically.
