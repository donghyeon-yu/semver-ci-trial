# Proposal

## Why

A release tool shows what a version becomes under each release type. It calls `inc` once for each name of a list of its own, and that list drifts from the release types of the package.

## What Changes

- `nextVersions(version, options, identifier)` returns the next version for each type of `RELEASE_TYPES`, `release` included, with `null` for a type that does not apply.
