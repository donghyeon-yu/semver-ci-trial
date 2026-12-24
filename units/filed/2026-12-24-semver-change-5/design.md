# Design

- `nextVersions` calls `inc` with each type of `RELEASE_TYPES` and hands on its arguments, so the reading of the options, of an identifier in their place and of the base stays in `inc`, and a type that `inc` cannot apply has its `null`.
- The types come from `RELEASE_TYPES` alone, which holds `release`, because a second list could drift from the first.
- The Purpose of the spec names what the root exports, and a delta holds requirements only, so `nextVersions` is written into the Purpose directly.
