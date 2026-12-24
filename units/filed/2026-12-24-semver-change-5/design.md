# Design

- `src/functions/next-versions.ts` maps `RELEASE_TYPES` to the results of `inc`, so that the keys follow the one list of the package and the values follow `inc`, its reading of the options and its `null` included.
- `release` goes into `RELEASE_TYPES` and not into a list of `nextVersions`, because a second list would drift as the list of the tool did.
- `truncate` reads `RELEASE_TYPES` to refuse a type. It names `release` as refused, because a truncation to `release` was not asked for and its spec shows `null` for it.
- `src/index.ts` exports `nextVersions`, and the Purpose of the spec names it.
