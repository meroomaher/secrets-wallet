# Auroras Vault 0.1.0 • interim delivery
**Development build for fictional fixtures only. Final acceptance is open.** Auroras Technologies · auroras.ae

## Delivery state
The supplied GitHub repository meroomaher/secrets-wallet cloned with no commits. The work is on local feature/offline-vault. A push dry run failed because Git had no username credentials. The connector repeatedly requested authentication and GitHub CLI returned HTTP 401. No pull request, push, main merge, hosted workflow or release. P0 has a runnable foundation. P1–P11 each have partial scope. P12 has an unsigned Linux test build and unexecuted Windows packaging configuration. See REQUIREMENTS.md for per-section tests and gaps.

## Implemented and exercised
Linux Electron with a sandbox-configured renderer, typed checks on selected JavaScript modules, a bounded authenticated snapshot store and a worker for password derivation. The packaged Playwright run exercised setup, password and combined-factor create and unlock, records, masking and reveal, clipboard readback, search, environment creation, Ed25519 generation, theme selection, preferences, Trusted Workspace, Quick Access routing and keyboard selection, encrypted backup and restore as a separate wallet, and locked IPC denial. Navigation for Quick Access was injected, and file dialogs were replaced with temporary test paths. Playwright launches Electron with test flags including no-sandbox in this environment. This does not verify OS sandbox enforcement.

![Dark dashboard with fictional records](dashboard.png)
![Light dashboard with fictional records](light.png)

## Implemented with limited verification
Native policy transitions, authentication changes, key-file-only operation, rotation, text and binary fields, linked dotenv generation, environment diff, configuration snapshots, per-change backups, SSH import, RSA, generators, export prompts, tray, close and startup handling. Core tests cover selected functions separately. Native Windows runs, installer and portable tests have not run. No .exe files exist in this delivery.

## Results
Local unit and integration suite passed 23 tests. Prettier and syntax checks passed. Selected module TypeScript checking passed. Linux directory packaging and packaged desktop smoke passed. Development checks initially caught unsupported native Argon2 and asynchronous clipboard handling. Both were fixed and retested. Production npm audit reported zero known vulnerabilities. Full audit still reported ten moderate findings in the glob build dependency chain after tar and minimatch updates. Do not dismiss these or assume an audit is a security review. No independent cryptographic, penetration, accessibility or platform certification.

Single sample per fixture using Node 24.22.3 in Linux. Encode includes JSON and GCM. Open includes worker startup, Argon2id, GCM, validation and redaction. Scan is a metadata filter. No disk, UI rendering, IPC, RSS or percentile measurements. See tests/bench.js.

|Records or file|Bytes|Encode ms|Open ms|Scan ms|
|---|---:|---:|---:|---:|
| 100 | 32436 | 0.8 | 534.0 | 1.6 |
| 1000 | 324036 | 2.9 | 343.3 | 1.9 |
| 10000 | 3249036 | 30.6 | 447.3 | 7.5 |
| attachment | 2796683 | 9.0 | 391.9 | 0.0 |

## Resume
Read SECURITY.md and THREAT-MODEL.md before using fixtures. Clone the supplied bundle with git clone -b feature/offline-vault AurorasVault.bundle vault and follow BUILD-AND-RELEASE.md. Add the GitHub remote separately, fetch, compare any new history and push only a reviewed feature branch. The owner must establish a PR base if the remote is still empty. Do not merge automatically.

Continue with the open Windows authentication gates and P5–P9 gaps in the matrix. Implement native key deployment and privileged hosts changes only with Windows fixtures and ACL review. Complete P10–P11 Windows checks and run P12 through a Windows runner. Expected outputs if successful are dist/AurorasVault-Setup-x64.exe and dist/AurorasVault-Portable-x64.exe. The local Linux directory build is for testing on a compatible graphical Linux system only.

## Continuation
Storage serialization and the guided onboarding increment passed local checks. The Linux Electron test includes demo creation, combined-factor reopen and sidebar toggling. Native Windows behavior remains unverified.

The packaged Linux test changed a combined-factor wallet to RSA-3072 and reopened it. Tests also cover backward rewrap, tamper, mismatched RSA and unsupported signing key rejection.

Installed Windows account access is implemented but unverified on Windows. Unit tests use an in-memory provider double and check fail-closed availability, session invalidation, ID and header binding. The Windows-only Electron enrollment, reopen and rotation test is queued for CI. PIN and genuine Hello remain absent.

P3 packaged Linux checks passed template creation without value carryover, reveal and hide all, bulk move, parent filtering and grid layout. Initial selectors for the template and collection were corrected after timeouts and ambiguity.

P4 temporary trust is main-process session state only. Timer overrides are encrypted. The packaged Linux workflow covered all five levels, temporary access ending on lock, reauthentication, blocked Maximum controls and preserving a changed clipboard. The full suite passed 22 core tests at this checkpoint.

## Latest verification
All 23 core tests passed. Format, syntax, selected type checks and packaged Linux desktop test passed including all five profiles, replacement clipboard preservation, temporary trust ending on lock, local security review, expiration reminders, RSA migration and uncaught renderer error checks. Two earlier GUI assertions failed on the template accessible name and ambiguous collection text. Both were fixed and rerun. The audit numbers above are from the earlier dependency scan. No dependency versions were changed in this increment.

GitHub still returned no refs on remote inspection and rejected the dry-run push for missing credentials. PR-DRAFT.md is a local draft. No remote change or Windows execution occurred.

## Hosted verification
The original push reached GitHub. Run 49109155330 failed Windows formatting and Linux secret detection. Checkout line endings are now pinned to LF. A filename-only scanner handles the isolated PEM parser constant and rejects raw markers and token fixtures.
