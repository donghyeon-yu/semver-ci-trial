# Proposal

## Why

`prerelease` gives the prerelease of a version text, but nothing gives its build metadata. A user who shows the commit that a version such as `3.4.1+sha.5114f85` carries has to split the text, and gets it wrong for versions written loosely.

## What Changes

- `build(version, options)` of `semver/functions/build` returns the build identifiers of a version, or `null` when it has none or the text is not a version.
- The package exports `build` from its root.
