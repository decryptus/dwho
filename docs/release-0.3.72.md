# DWho 0.3.72

Use `dwho.access.grant_sources` to find the explicit rights that apply to
an authenticated account on one resource. Pass a trusted directory snapshot,
the account, tenant and resource IDs, and the list of supported rights.
The result groups rights by account or group. An empty result grants nothing.

Group inheritance follows active ancestors in the same organization.
A cycle or an invalid parent disqualifies that group path. The application
still authenticates the account and applies its own eligibility rules.

## Français

`dwho.access.grant_sources` détermine les droits explicites d’un compte
authentifié sur une ressource. Fournissez un instantané fiable de l’annuaire,
les identifiants du compte, du locataire et de la ressource, ainsi que la
liste des droits reconnus. Le résultat regroupe les droits par compte ou
par groupe. Un résultat vide n’accorde aucun droit.

L’héritage suit les groupes parents actifs de la même organisation.
Un cycle ou un parent invalide exclut la branche concernée. L’application
assure toujours l’authentification et applique ses propres conditions d’accès.
