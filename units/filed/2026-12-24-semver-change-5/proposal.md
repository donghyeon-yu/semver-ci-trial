# Proposal

## Why

A release tool shows what a version becomes under each release type. It calls `inc` once for each name of a list of its own, and that list drifts from the release types of the package. `RELEASE_TYPES` does not help it, because it leaves out `release`, which `inc` takes.

## What Changes

- `nextVersions(version, options, identifier)` returns the next version for each release type, with `null` for a type that does not apply.
- `RELEASE_TYPES` also holds `release`, as its last entry.
- `truncate` keeps its behavior: it still returns `null` for `release`.
