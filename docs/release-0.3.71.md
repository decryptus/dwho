# DWho 0.3.71

DWho now requires Sonicprobe 0.3.68 or later and HTTPdis 0.8.1 or later.
HTTPdis 0.8.1 requires OAuthlib 4.0.1 for its optional OAuth provider; the base
package and its interfaces are unchanged. Sonicprobe 0.3.68 adds optional AI
routing and keeps SQLite compatible with Python 3.15.

The minimum pycryptodome version is 3.19.1 and the minimum requests version is
the first patched release each supported interpreter can install (2.20.0 on
Python 2.7 to 3.6, 2.31.0 on 3.7, 2.32.4 on 3.8 and 3.9, 2.33.0 on 3.10+).
Python 2.7 and Python 3.5+ remain supported.

The source distribution now contains only the files needed to build and run
DWho; tests, documentation and packaging material are no longer included.

Upgrade the installed package or rebuild the application image, then restart the
service so the running process loads the updated dependencies.

## Français

Cette version exige Sonicprobe 0.3.68 et HTTPdis 0.8.1 ou ultérieurs. HTTPdis
0.8.1 exige OAuthlib 4.0.1 pour son fournisseur OAuth optionnel ; le paquet de
base et ses interfaces sont inchangés. Les minimums de pycryptodome (3.19.1) et
de requests (première version corrigée installable par chaque interpréteur) sont
relevés. Python 2.7 et Python 3.5+ restent pris en charge. L'archive source ne
contient plus que les fichiers nécessaires à la construction et à l'exécution.
Mettre à jour le paquet ou reconstruire l'image, puis redémarrer le service.
