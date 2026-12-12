# Architecture
A single Electron main process owns one unlocked session. Sandbox UI uses a small preload capability bridge. Managed UUID files in userData isolate wallets. External packages enter via native open dialog and independent encrypted copies. No network, database server or disk search index.
