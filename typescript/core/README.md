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

Pass the second argument of a run callback (third for a notification resolver)
to your HTTP client as an AbortSignal. A switch, access refresh or logout
aborts the previous scope. Late results still fail with `stale_context`.

```ts
const menu = session.venues(rows, matches);
const {options, value} = menu;
function onChange(id: string) {
  const target = menu.resolve(id);
  session.select(target.tenant, target.site);
}
```

Supply rows with tenant and site IDs, a name and display detail. The optional
predicate receives name and detail, for example from Sonicprobe searchTerms.
Options include only matching granted sites, active first. Treat option IDs as
opaque. Resolve against the displayed menu after confirming any unsaved edits.
An expired menu rejects selection. Rebuild it on access or context changes.
