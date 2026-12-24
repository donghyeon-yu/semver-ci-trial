# Proposal

## Why

For a prerelease between the bounds of a range that does not admit prereleases, such as `1.5.0-beta` and `^1.0.0`, `gtr` and `ltr` both give `true`, so a caller that marks versions as older or newer than a range marks this one as both. A caller that wants to know on which side of a range a version is also has to ask twice.

## What Changes

- `outside`, and with it `gtr` and `ltr`, gives `false` for a version within the bounds of a set, also when the set does not admit its prerelease.
- `compareToRange(version, range, options)` is added and exported from the root: `1` above the range, `-1` below it, `0` otherwise.
