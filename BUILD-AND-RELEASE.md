# Build and release
Use Node 24.22.3 and npm 11.19.1. From a clean checkout run

```sh
npm ci --ignore-scripts
node node_modules/electron/install.js
npm run lint
npm run check
npm test
npm run desktop
npm start
```

Build-time downloads require network. Linux needs a graphical session or Xvfb. Run Electron as an ordinary user with its normal sandbox. Use the following for an unpacked local test build on Linux.

```sh
npx --no-install electron-builder --linux dir -c.electronDist=node_modules/electron/dist
```

On a Windows x64 runner run `npm run pack:win -- --publish never`. Expected, unverified paths are dist/AurorasVault-Setup-x64.exe and dist/AurorasVault-Portable-x64.exe. Both are unsigned. Verify checksums, installer, uninstall, Windows permissions, startup and portable data placement in disposable VMs. Keep backups off-device. Never remove userData during upgrade.

.github/workflows/verify.yml requests Linux and Windows verification, JUnit, Windows packaging, SHA-256, SBOM and draft notes on branches, PRs, manual dispatch and v tags. The owner must restrict tag creation and approve versions before tagging. No publishing step. Use semantic versions. Manually review dependencies and perform independent security review and signing before releasing. No release or workflow execution has been confirmed.
