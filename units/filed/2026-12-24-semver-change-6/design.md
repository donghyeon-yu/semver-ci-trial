# Design

- `SemVer.inc` makes the new prerelease of `pre` in a list of its own and puts it on the version only after the checks, so a throw leaves the version unchanged.
- The prerelease made is compared with the one the version had only when an identifier is given and the version had a prerelease. `premajor`, `preminor`, `prepatch`, and `prerelease` on a version without a prerelease raise the version first and empty the prerelease, so they take any identifier.
- An identifier such as `alpha.beta` is kept in the prerelease as one item. Both prereleases are therefore joined and read again by `readPrerelease`, which the constructor uses too, before they are compared.
- `comparePrereleases` holds the comparison that `comparePre` made, and both `comparePre` and `inc` call it, so that `inc` refuses what `compare` calls lower.
- The function `inc` already turns a throw into `null` and needs no change.
