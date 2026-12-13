# Auroras Vault • development guide
Use fictional data only. Start with the commands in BUILD-AND-RELEASE.md. Choose a wallet name and unique passphrase of at least 12 characters, confirm it and choose a privacy profile. The wallet name stays encrypted. Note the wallet identifier on the lock screen. Lock to create or open another wallet. There is no recovery backdoor.

Choose New secret and a template. Set a title, edit the fields and save. Open the record to attach a file, copy, export, reveal, edit or trash. When editing masked fields leave an unchanged field alone. Use Trash to restore or permanently remove. Exports require a new destination. Wallet size is capped at 16 MiB including encryption and base64 overhead. Maximum 20,000 records, 500 fields per record and 2 MiB per attachment. Keep labels within 256 characters and descriptions within 4,096.

## Privacy
|Level|Visibility|Idle minutes|Clipboard seconds|
|---|---|---:|---:|
|0 Trusted Workspace|Visible|off|off|
|1 Relaxed|Visible|60|120|
|2 Standard|Masked|10|30|
|3 High Privacy|Masked, reauthenticate|2|15|
|4 Maximum Privacy|Masked, app copy and exports blocked|1|5|

Standard and higher remask individual reveals after 15 seconds. Lowering privacy requires your password. Level 0 persists until changed. All levels start locked. Lock before walking away. Close can hide the app. Choose Exit application from the tray for a complete exit.

## Infrastructure tools
Environment Studio stores one record per project/profile name. Import UTF-8 files under 1 MB or paste raw assignments. Visual edits use literal dotenv syntax including quotes. The parser accepts ASCII variable names, export prefixes, empty values, single/double quotes, escaped characters, multiline quoted text and comments. Unquoted # starts a comment. Duplicate keys and malformed lines are rejected. No expansion, execution or unescaping. Parser preserves BOM and CRLF but browser text inputs may normalize them. Compare uses literal values. Apply one incoming change and compare again. Preview example blanks all assignments. Manually inspect comments for secrets. Save before leaving. The editor closes after 60 seconds without edits at Standard and above.

Link field writes an explicit @vault:record-id:field-id marker. Copy or export the dotenv field to resolve it against current same-wallet text. Deleted references, environments, files and values containing newlines, NUL, dollar, backslash or single quotes are rejected. Replace the marker manually for a literal. Existing external files never update.

SSH keys generates Ed25519 or RSA keys or imports an unencrypted compatible private key. Use individual field exports. Exported private keys are unencrypted. Do not deploy without restrictive file permissions. Hosts files and SSH configuration open copies, review line changes and save encrypted records. They never apply system changes.

## Backup and restore
Use Security to change credentials, rotate keys, configure pre-change backups, save a manual encrypted copy, or export using a new password. Keep a verified encrypted copy off-device. Automatic backups share the original device and retain old authentication. Select Previous versions on the lock screen or Import backup with its password. Restoring creates a new wallet. Test recovery before relying on it. Plain JSON includes trash and all secret material. JSON reimport is unavailable.

Ctrl+Alt+V opens the app. Ctrl+Alt+K opens Quick Access, arrows select and Enter opens. Escape dismisses. Ctrl+Alt+N/P/E/S opens new secret, generator, environments or SSH keys. Ctrl+Shift+L locks. Conflicts appear in Settings.

For Key file only or Password + key file, choose Generate key file first, save it separately, and select that dedicated file at the prompt. The generated file is unencrypted. Make a protected second copy. Combined mode requires both factors. On unlock, choose the same mode again. In Security choose the destination method before changing authentication or exporting an encrypted copy. Changing a key-file wallet to a password removes the key-file requirement for the current wallet. Old backups still require the original factors.

The four setup steps collect a name and icon, optional fictional examples, authentication, recovery retention, privacy and desktop preferences. Setup defaults to three previous versions. Pick zero to opt out. Toggle navigation with the menu button.

Choose RSA private key to use a dedicated RSA-3072 or RSA-4096 unencrypted PKCS#8 PEM file. Generate RSA private key creates a new RSA-3072 key in a private location you choose. Protect this unencrypted file separately and retain a second secure copy. Choose the same key at unlock. SSH signing keys and password-encrypted PEM files are unsupported. Security → Change authentication can rewrap a wallet. A previous copy may still open with old factors.

Only installed Windows builds offer account access in Security. Enroll only on a dedicated Windows account, then select the wallet ID and use the Windows account button at unlock. Keep portable factors for sensitive actions, revocation and migration. Rotate the encryption key to revoke the shortcut. This feature is awaiting Windows validation.

Save as reusable template stores a category and text field names without values or attachments. Select a saved template on New secret. Use slash-delimited paths such as Ops/Atlas to create nested collections. Select records and enter a path to move them or a single tag to append. Clearing a collection moves records to Unfiled. Changing filters resets selection. Reveal all and Hide all operate on text fields and apply the current privacy rules.

In Security you can shorten idle, clipboard and reveal timers within each profile. A password or dedicated key is required. Temporary Trusted Workspace access lasts 5, 15 or 60 minutes or until lock. Expiry locks the wallet. Manual lock, suspend, Windows session lock and exit end temporary access. Unlock restores the saved policy. Selecting Trusted Workspace from the main profile selector persists the preference.

The dashboard shows expired records and dates due within 30 days. Security → Review wallet locally checks nonempty fields named like password, passphrase, passwd or pwd. It flags values shorter than 12 characters and identical values across fields, excluding attachments and trash. It shows the local version count and latest 20 recorded changes.

### Project and profile changes
Use Project for a shared group such as Atlas and Profile for a name such as .env.staging. The project filter uses collection paths. Enter comma-separated required names to flag absent keys in this profile and in incoming comparisons. A present empty assignment counts as present. Filter variables, rename, duplicate, reorder or delete in the visual editor. It shows up to 200 matching assignments. Raw text covers the rest.

Edit environment → Previous content → Load version into editor replaces the draft. Review and save to restore. Only the previous ten text revisions are retained. Project and required-name settings stay current. Link tokens resolve to current field values. Preview example removes all values and comments by default. Keep reviewed comments only after inspecting them for sensitive material.

## Use a separate wallet folder
Lock your wallet. Select **Choose folder** during setup or unlock. Pick a private local directory. Vault creates an **Auroras Wallets** subfolder or reopens one it recognizes. Keep the entire folder together, including the hidden marker. Choose the same location again after restart. **Use application data** returns to the default wallet list. Switching folders never moves existing wallets.

Use portable authentication for these wallets. Windows account enrollment is unavailable here. Lock before disconnecting a drive. If the folder becomes unavailable, reconnect it and select it again. Keep independent encrypted backups on another device. Automatic versions share the wallet's drive.

## Check your recovery plan
Select **Open Backups after setup** or visit **Backups** in the sidebar. Use **Encrypted backup** to save a new file on a different device. Standard and High require confirmation with the wallet factors. Maximum Privacy blocks exports. The version count at the bottom covers local snapshots only and updates when wallet data refreshes.

To test the copy, lock your wallet, choose **Import backup**, select the original authentication method and supply its factors. Choose **Verify backup only** and select the file. Verification clears the password field and leaves the wallet locked. To recover the contents, enter the original factors again and choose **Restore as new wallet**. Keep the original file until you have checked the restored records and attachments. Local snapshots can be restored through **Previous versions** on the unlock screen.

## Switch or duplicate a wallet
Select the active wallet name or **Wallets**. The active ID identifies this wallet on the unlock screen. Other wallets in this folder appear by ID to keep their names private. **Lock and switch** opens the locked screen with the destination selected. Supply its own factors. You can also lock and start setup or import.

To make a separate working copy, enter a different name and choose **Create duplicate**. Confirm the current portable factors. Vault selects the new ID and keeps the original open. Switch to the copy before editing. The copy starts with the same factors and its own key. Windows account enrollment, earlier wallet snapshots and audit history stay with the original. The copy shares the storage device, so keep a separate backup.

## Find and transfer records
**Recently Used** lists up to 30 records opened during this unlock, including records copied from Quick Access. Clear the list there or lock the wallet. Overview shows up to five recent entries and shortcuts to the server template, generators, SSH keys, environments and wallet import.

**Import and Export** offers three full-wallet outputs. Encrypted copy uses the protection you choose, encrypted backup retains the current portable factors and plaintext JSON exposes all values. Use a new filename in a private directory. JSON import is unsupported. To bring in an encrypted wallet, choose **Lock and choose wallet**, then verify or restore it as a separate copy.

**Help and About** lists shortcuts and marks conflicts. It works offline.

Use **Ctrl+K** inside the workspace to focus search. This differs from **Ctrl+Alt+K**, which opens Quick Access globally. Keyboard users can also tab to **Skip to search** before the sidebar. After a drive disconnect, reconnect the same folder and choose **Retry storage**. Unlock again with your original factors.

## Desktop controls
Click the icon next to the wallet name during setup. Choose a color and search the outline icons. For an existing wallet open **Wallets**, choose an icon and select **Save icon**. The monitor, sun and moon buttons follow the system, light and dark themes respectively.

In Environment Studio edit values in the table. Open the three dots to rename, link, reorder, duplicate or remove a variable. Press Enter to commit a rename or Escape to cancel it. Expand **Raw dotenv** for multiline editing and comments. Editing displays plaintext. Record fields use compact rows with direct reveal and copy actions where allowed.
