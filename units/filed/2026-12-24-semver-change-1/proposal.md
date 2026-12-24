# Proposal

## Why

Identifiers made of digits are compared after they are turned into JavaScript numbers, which are exact only up to 9007199254740991. Two nightlies such as `2.4.0-nightly.20261219093015123` and `2.4.0-nightly.20261219093015124` therefore compare as equal, `sort` leaves them out of order, and `maxSatisfying` can return the older one. Semantic Versioning compares identifiers made of digits numerically and sets no limit on their length.

## What Changes

- `compareIdentifiers` compares two identifiers made of digits by their whole value, however many digits they have.
- The order of prereleases and of build metadata follows, because both compare their identifiers with `compareIdentifiers`.
- How a version is read does not change: a prerelease identifier of digits that is not lower than `MAX_SAFE_INTEGER` stays a text.
