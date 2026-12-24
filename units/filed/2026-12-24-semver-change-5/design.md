# Design

- `nextVersions` calls `inc` with each type of `RELEASE_TYPES` and hands on its arguments, so the reading of the options, of an identifier in their place and of the base stays in `inc`, and a type that `inc` cannot apply has its `null`.
- `release` is added to `RELEASE_TYPES` rather than to a list of `nextVersions`, because a second list could drift from the first. It is the last type, so the order of the others stays.
- `truncate` tested its type against `RELEASE_TYPES` alone, and would cut a version down to `release` once the list has it. It refuses `release` by name, so what it returns does not change.
- The Purpose of the spec names what the root exports, and a delta holds requirements only, so `nextVersions` is written into the Purpose directly.
