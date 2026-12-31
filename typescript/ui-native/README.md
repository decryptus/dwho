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
