# Trust boundaries before format v1
Protect wallet fields, files, names and credentials against offline theft and modification. Assume an honest OS, authenticated user, local disk and trusted main process. A reader sees size, times, path and KDF version and can guess passwords offline. Use long unique passphrases, Argon2id and independent random data keys. Authenticate both envelope and content. Reject malformed lengths before KDF. Atomic replacement protects against torn writes. Rollback, deletion, disk loss and password loss require separately protected verified copies.
Treat file input and renderer requests as hostile. Only native pickers select external files. Keep keys in main. Restrict renderer to local assets, deny permissions and navigation. An unlocked compromised renderer can capture input and displayed data. Lock must invalidate outstanding operations. No defense against administrator, malware, clipboard history/sync, screenshots, swap, dumps or JS memory inspection. Physical erasure cannot be guaranteed.

## Asymmetric unlock before AVR1
Use a dedicated authorization key supplied through a native picker. A stolen unencrypted private key plus wallet grants access. Never store the private key in the wallet, settings or renderer. Require RSA-3072 or RSA-4096 and reject signing-only or undersized keys. Wrap the data key with RSA-OAEP SHA-256 and an explicit format label. Reject malformed lengths before decryption. The public key enables creation of a replacement wallet, so this mechanism cannot attest sender identity or prevent whole-file replacement. Trust provenance independently. Test wrong keys, header damage, cross-format rewrap and malformed files.

## Windows account shortcut
An optional local OS-protected copy of a wallet key allows any process acting as the signed-in Windows user to access that wallet. This weakens isolation from same-account programs. Require explicit enrollment and portable authentication, prohibit portable registration and continue to require portable factors for reauthentication. Bind the protected material to the wallet UUID, factor mode and current header. Revoking local access should rotate the data key, because deletion cannot invalidate copied key material. Preserve independent portable recovery. Windows Hello and PIN verification are separate designs.

## Environment history
Past dotenv text is as sensitive as current content. Retain only a bounded number of prior versions inside the encrypted snapshot. Never return old text through search, normal views or metadata. Require a live authorized session and current record identity for a history read. Old links refer to present wallet fields. Examples must remove all values and require review of retained comments, which can also contain credentials.

## Portable folders
Only a native directory picker can select an external wallet root, and only while locked. Treat removable media as untrusted. Reject symbolic links within managed storage, reject reused or redirected roots after device replacement and never fall back silently on write. Revalidate location on access. An active local adversary can still race path checks. Use only private, trusted, local filesystems with reliable locks. Do not place account credentials on external media.

## Recovery checks
A filename and timestamp cannot prove integrity. Treat version lists as unverified inventory. Verify an external snapshot only while locked, with the original portable factors. Validate authenticated content without opening a session, writing a wallet or returning its fields. A successful check does not establish origin, freshness or continued availability.

## Switching and duplicating wallets
Switching must destroy the active session before another wallet can unlock. Carry only an opaque target ID or setup intent through the reload. Never expose locked titles. Duplication copies sensitive records, so require the original portable factors every time, deny Maximum Privacy, and check session validity again after derivation. A new random key separates the copies but anyone holding the shared factors can open both. Keep Windows enrollment and temporary trust out of the copy.

## Recent activity
Recent access can expose work patterns. Store only a bounded list of record IDs in the unlocked renderer, never field contents, search text or timestamps. Resolve against the current live records and discard on renderer reload at lock. Keep import and export on the same authenticated main-process paths as Security.
