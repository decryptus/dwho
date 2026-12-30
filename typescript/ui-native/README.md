# @decryptus/dwho-ui-native

Optional React Native controls. Inject the host primitives once at module scope.

```ts
import {View, Text, Pressable} from 'react-native';
import {createNativeUI} from '@decryptus/dwho-ui-native';
export const {VenuePicker, Confirmation} = createNativeUI({View, Text, Pressable});
```

Use the same localized props as the web controls. Provide unique option IDs,
wrap long venue lists in a scroll view and set pending during a decision.
The host supplies the theme, authorization and final server validation.

For the searchable modal, inject the additional platform components once.

```ts
import {Modal, ScrollView, TextInput} from 'react-native';
import {createNativeVenueDialog} from '@decryptus/dwho-ui-native';
export const VenueDialog = createNativeVenueDialog({
  View, Text, Pressable, Modal, ScrollView, TextInput
});
```

Mount while open. Pass options and value from `session.venues`, a controlled
query, onQuery, onChange and onClose callbacks, and translated label, search,
current, empty and close strings. Recompute options on each query. Set disabled
while pending. Back and accessibility escape both request dismissal via onClose.
