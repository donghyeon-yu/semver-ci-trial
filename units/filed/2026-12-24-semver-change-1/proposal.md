# Proposal

## Why

Identifiers made of digits were compared as numbers of JavaScript, which hold integers exactly only up to 9007199254740991. Two nightly versions such as `2.4.0-nightly.20261219093015123` and `2.4.0-nightly.20261219093015124` could therefore compare as equal, so `eq` gave `true`, `sort` left them out of order and `maxSatisfying` could pick the older one. Semantic Versioning compares identifiers of digits numerically, whatever their length.

## What Changes

- `compareIdentifiers` and `rcompareIdentifiers` compare two identifiers of digits by their whole value, however many digits they have.
- The order of prereleases and of build metadata, and what is built on it (`compare`, `sort`, `rsort`, ranges), follows that value.
- What `SemVer` holds in `prerelease` and `build` stays as it is.
