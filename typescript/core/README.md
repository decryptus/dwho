# @decryptus/dwho

Private TypeScript development package for account, venue and notification state.

```ts
import {createAccount} from '@decryptus/dwho';
const session = createAccount(accountId, clearDraftsAudioAndCache);
session.refresh(serverResolvedAccess);
session.select(tenantId, venueId);
const items = await session.run('read', scope => loadItems(scope.site));
session.clear();
```

Use stable IDs from the server. When venue IDs are globally unique but a
tenant key is unavailable, scope each venue to its own ID. Never use a
display label as a key. On membership changes reload effective permissions
and reselect the venue. Serialize refreshes and call clear on logout.
Enforce every operation server-side. Discarding stale results cannot undo writes.

Pass only an opaque reference to notification(). Its resolver must fetch the
authorized record and its scope from the server. Never use a push to execute
a command. Registration and platform delivery belong to the host application.
