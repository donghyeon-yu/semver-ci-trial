# Design

`src/functions/build.ts` reads the version with `parse(version, options)` and returns the `build` array of the result when it holds identifiers, and `null` otherwise, as `src/functions/prerelease.ts` does for the prerelease. `SemVer` already keeps the build identifiers as texts, so its class does not change.

`src/index.ts` exports `build` by name, next to `prerelease`.
