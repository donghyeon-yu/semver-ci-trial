# Design

`src/functions/build.ts` reads the version with `parse`, as `prerelease` does, and returns the `build` array that `SemVer` already holds, or `null` when it is empty. The loose form is therefore read by the one expression that reads versions. The identifiers stay texts, because `SemVer` keeps them so: `001` and `1` are different build metadata.

`src/index.ts` exports `build` beside `prerelease`. The tests of the scenarios are in `test/parts.test.ts`, the file of the requirement.
