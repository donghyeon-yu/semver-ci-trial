# Design

`release` is added at the end of `RELEASE_TYPES`, so the places of the other types in the list stay.

`truncate` checks its type against `RELEASE_TYPES` and removes the prerelease for each type that does not start with `pre`, so it takes `release` with no change of its own code. `inc` takes `release` already. `pre` stays out of the list: `inc` takes it, and `truncate` returns `null` for it.
