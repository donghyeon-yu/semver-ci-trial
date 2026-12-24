# Proposal

## Why

`inc` takes the release type `release`, which turns `2.0.0-rc.3` into `2.0.0`, but `RELEASE_TYPES` does not list it. A menu built from that list lacks the step, and `truncate`, which takes only the types of the list, returns `null` for it.

## What Changes

- `RELEASE_TYPES` lists `release` after `prerelease`.
- `truncate(version, "release")` returns the version without its prerelease.
