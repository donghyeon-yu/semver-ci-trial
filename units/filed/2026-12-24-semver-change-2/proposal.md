# Proposal

## Why

`inc` takes `release`, which turns `2.0.0-rc.3` into `2.0.0`, but `RELEASE_TYPES` does not list it. A menu built from the list lacks the step that ends a release candidate, and `truncate`, which takes the types of the list, gives `null` for `release`.

## What Changes

- `RELEASE_TYPES` lists `release`, after the types that it lists now.
- `truncate` takes `release` and gives the version without its prerelease and its build metadata.
