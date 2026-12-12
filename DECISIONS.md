# Decisions
1. Use Node 24.22.3 tooling and Electron 45.7.0. Node's built-in Argon2id passed unit tests but Electron reported ERR_CRYPTO_ARGON2_NOT_SUPPORTED. Use hash-wasm in a worker and check compatibility against Node. AES-GCM stays native.
2. Use bounded authenticated snapshots for simple atomic recovery and encrypted metadata. This trades throughput and memory for a small format and no native database dependencies.
3. Use plain JavaScript with selected TypeScript checkJs validation, local DOM text nodes and CSS tokens. This avoids a renderer framework, bundler and remote assets but leaves more manual validation and moves full static typing to later work.
4. Only one unlocked wallet. Display UUIDs at unlock so wallet names stay encrypted. Import to a new independent wallet instead of mutating the selected file.
5. Keep external configuration edits in snapshots. No privileged helper until its target allowlist, ACLs, concurrency checks and rollback have native tests. Skip device-bound unlock until genuine native protection can be reviewed.
6. Pin build-tool overrides for tar and minimatch to address advisories. Linux packing succeeded. Verify ABI and behavior on Windows before accepting those overrides for distribution.
