# Continue Auroras Vault desktop implementation
Source branch is feature/offline-vault. Prior local milestone is 3f4fc68. The remote showed no branch refs.

## Review priorities
1. Check cooperative writer locking and conflict behavior during rewrap.
2. Review AVR1 parsing, OAEP label binding and migration of legacy wallets. Confirm external keys and old snapshots remain protected.
3. Run Windows CI and review account enrollment, portable exclusion and rotation. Check actual native prompts before use outside fixtures.
4. Exercise guided creation, organization, template redaction, temporary trust and clipboard replacement using fictional data.

See BUILD-AND-RELEASE.md. No merge or publication is authorized.
