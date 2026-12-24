# Proposal

## Why

A release tool shows what the current version becomes under each release type. It calls `inc` once for each name of a list of its own, and that list drifts from the release types that the package knows. The package's own list, `RELEASE_TYPES`, lacks `release`, which `inc` takes.

## What Changes

- `nextVersions(version, options, identifier)` is added and exported from the root. It gives the next version of each release type, keyed by the type, and `null` for a type that does not apply.
- `RELEASE_TYPES` ends with `release`.
- `truncate` still returns `null` for `release`.
