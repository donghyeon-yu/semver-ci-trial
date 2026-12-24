# Proposal

## Why

`inc` with `prerelease` or `pre` and an identifier that comes before the prerelease of the version gives a lower version: `beta` on `1.2.4-rc.1` gives `1.2.4-beta.0`. A release script that is run with the wrong stage then publishes a build that a registry lists as older than the one before it.

## What Changes

- `SemVer.inc` with `pre`, and with `prerelease` on a version that has a prerelease, throws when the identifier makes a prerelease lower than the one the version had, and leaves the version as it was.
- The function `inc` gives `null` in that case.
- Every increment that does not go down gives what it gave.
