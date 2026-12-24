# Design

- `src/functions/next-versions.ts` maps `RELEASE_TYPES` to the results of `inc`, so that the keys follow the one list of the package and the values follow `inc`, its reading of the options and its `null` included.
- `src/index.ts` exports `nextVersions`, and the Purpose of the spec names it.
