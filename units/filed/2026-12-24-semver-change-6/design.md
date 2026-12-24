# Design

- The case `pre` of `SemVer.inc` builds the new prerelease in a list of its own and sets it on the version only after the check, so a throw changes nothing.
- The check compares the texts of the two prereleases split at `.`, because an identifier such as `alpha.beta` is kept as one element of the list and would otherwise be compared as one identifier.
- `comparePrereleases` holds the comparison identifier by identifier. `comparePre` and the check both use it, so that they give one order.
- `premajor`, `preminor` and `prepatch` empty the prerelease before they run `pre`, so the check has nothing to compare there and any identifier is taken.
- The check runs only when an identifier is given: without one, `pre` raises a number or adds one at the end, which goes up.
