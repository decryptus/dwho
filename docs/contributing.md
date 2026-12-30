# Contributor documentation

This guide is for people changing or maintaining dwho. For installation, configuration and everyday use, start with the [user documentation](https://github.com/decryptus/dwho/blob/master/README.md).

## Development and releases

```sh
python -m pip install -e . mock
python -m unittest discover -s tests -v
python -m pip install build twine
python -m build
python -m twine check --strict dist/*
```

Tests use temporary files, SQLite, mocked Redis and actual local subprocesses.
CI also exercises SET and Streams against disposable Redis 5 and Redis 7 services.
To run those integration tests locally, point `DWHO_REDIS_TEST_URL` at a disposable
server and run `python -m unittest discover -s tests -p test_redis_integration.py -v`.
Only UUID-prefixed test keys are created/deleted; the database is never flushed.
No production service is contacted. See `.github/workflows/tests.yml` for the
compatibility matrix and `.github/workflows/pypi.yml` for release gates.

Session contracts are covered by `tests/test_sessions.py`; the existing Redis
integration discovery also covers actual expiry, conditional creation and
cross-manager revocation. Session code must stay independent of HTTP and account
models. This additive development change does not bump a published package;
consumers needing it before the next release must pin the reviewed commit.

To release, update `VERSION`, `RELEASE` and both version fields in `setup.yml`
together, then merge the tested PR. The publication workflow validates the package,
creates `vX.Y.Z` on master and publishes the same artifacts using PyPI Trusted
Publishing (`decryptus/dwho`, `pypi.yml`, environment `pypi`). Existing version tags
are never moved. Ordinary commits on an already tagged version do not republish it.

License: GPL-3.0-or-later. See [LICENSE](https://github.com/decryptus/dwho/blob/master/LICENSE).

See the [September 2026 code and architecture review](https://github.com/decryptus/dwho/blob/master/docs/REVIEW.md) (French).

## Documentation rules

Keep user instructions and contributor material separate. The repository [engineering requirements](https://github.com/decryptus/dwho/blob/master/AGENTS.md) define the review and validation rules. Preserve user-facing compatibility, security and recovery guidance when moving internal explanations.

## Propagate shared-library releases

A stable release of Sonicprobe, DWho or HTTPdis includes a consumer follow-up.
After confirming the package and matching immutable tag, discover the current
dependent repositories and inspect existing update PRs. Raise maintained minimum
requirements or exact pins to the adopted release, even when an older `>=` bound
already permits it. Preserve extras, environment markers and supported Python
versions. An incompatible upper bound or interpreter requirement needs a reviewed
compatibility decision, not a forced resolver override.

Update coupled source SHAs, locks and verified archive hashes, expected installed
environments, examples and user documentation in the same PR. Keep historical
release records and explicitly tested legacy/rollback fixtures unchanged. Update
a separately qualified component set together instead of replacing one pin in it.
Run collection guards, installed-package and relevant consumer/integration checks;
review and merge the final tested head under the repository merge policy.

A daily external follow-up checks published stable releases and resumes incomplete
consumer updates. It must reuse existing PRs, avoid concurrent work and report only
changes or actionable blockers. It is not a GitHub release webhook or a guarantee
of immediate propagation. Repository delivery must still record affected consumers
and any remaining publication work. Shared-library cycles must not generate an
endless series of releases: batch dependency updates and retain the existing
release/deployment authorization and qualification gates. Never rewrite a release.

## Access policy

Keep `dwho.access` independent of request, storage and UI objects. Exercise
the complete ancestry even for a direct group member. Disabled, cross-organization,
cyclic and over-depth chains must never supply grants. The default depth is
16 groups including the target. Run `tests/test_access_policy.py` through
unittest discovery and verify consumer-specific restrictions separately.
