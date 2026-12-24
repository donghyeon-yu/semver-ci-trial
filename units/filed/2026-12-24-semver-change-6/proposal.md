# Proposal

## Why

`inc` with `prerelease` and an identifier that comes before the prerelease of the version gives a lower version: `1.2.4-rc.1` with `beta` gives `1.2.4-beta.0`. A release script that runs with the wrong stage then publishes a build that a registry lists as older than the one before it.

## What Changes

- `SemVer.inc` with `pre`, and with `prerelease` on a version that has a prerelease, throws an `Error` when the identifier would give a lower prerelease, and leaves the version as it was.
- `inc` of `semver/functions/inc` returns `null` in that case, as it does for each increment that throws.
- The increments that go up give what they gave before.
