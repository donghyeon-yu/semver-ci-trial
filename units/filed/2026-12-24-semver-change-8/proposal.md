# Proposal

## Why

For `1.5.0-beta` and the range `^1.0.0`, both `gtr` and `ltr` say true, so a caller that places a version against a range sees it as newer and older at once. The version lies between the bounds of the range, so it is neither. A caller also has to ask two functions to place one version.

## What Changes

- `outside`, and with it `gtr` and `ltr`, gives `false` for a version within the bounds of a set of the range, even where the set does not admit prereleases.
- `compareToRange(version, range, options)` is new, and is exported from the root: `1` for a version above the range, `-1` for one below it, and `0` otherwise.
