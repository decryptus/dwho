# @decryptus/dwho-ui

Optional React web controls. Pass a localized label, a unique list of
{id, name} pairs, the active ID (or null) and onChange to VenuePicker.
Use a stable ID for each option across tenants. Confirmation is an inline
fieldset with localized prompt, cancel and confirm text, onCancel and
onConfirm callbacks. Set pending during an operation. The host supplies
the theme, authorization and final server validation.

Mount `VenueDialog` while open and unmount it on dismissal. It uses a native
HTML dialog with modal focus management and Escape handling. Pass the options
and value from `session.venues`, a controlled query and onQuery callback,
onChange and onClose callbacks, plus translated label, search, current, empty
and close strings. Recompute options on each query. Set disabled while pending.
