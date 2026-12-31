# DWho TypeScript workspace

Private development packages. Build with Node 22 and npm from this directory.

- [Account, access and notification state](core/README.md)
- [Optional web controls](ui/README.md)
- [Optional native controls](ui-native/README.md)

The core has no React dependency. Give both renderers translated strings
and callbacks from the host. Keep transport in HTTPdis and generic
validation and localization in Sonicprobe. The packages compose through
plain data and callbacks without depending on unpublished registry versions.
