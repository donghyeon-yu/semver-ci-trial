# Design

- `release` is added at the end of `RELEASE_TYPES`, so the place of each other type in the list stays.
- `truncate` needs no change in its code: it takes each type of `RELEASE_TYPES`, and for a type that does not start with `pre` it removes the prerelease and changes the numbers only for `major` and `minor`. `release` therefore gives what `patch` gives.
- `inc` takes `release` already and does not read the list. `pre`, which `inc` takes too, stays out of the list, and `truncate` gives `null` for it.
