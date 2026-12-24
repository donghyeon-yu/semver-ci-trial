## ADDED Requirements

### Requirement: A version is compared to a range

`compareToRange(version, range, options)` of `semver/ranges/compare-to-range`, which the package also exports from its root, returns `1` when `gtr(version, range, options)` is true, `-1` when `ltr(version, range, options)` is true, and `0` otherwise, so `0` for a version within the bounds of a set and for one between two sets. It reads the version and the range as `outside` reads them, which may throw.

#### Scenario: A version is placed below, within or above a range

- **WHEN** `compareToRange("0.9.0", "^1.0.0")`, `compareToRange("1.5.0", "^1.0.0")`, `compareToRange("2.0.0", "^1.0.0")` and `compareToRange("2.5.0", "<1.0.0 || >=3.0.0")` are evaluated in this order
- **THEN** they give `-1`, `0`, `1` and `0`

#### Scenario: A prerelease is placed by the bounds of the range

- **WHEN** `compareToRange("1.5.0-beta", "^1.0.0")`, `compareToRange("1.0.0-beta", "^1.0.0")`, `compareToRange("2.0.0-beta", "^1.0.0")` and `compareToRange("1.0.0-beta", "^1.0.0", { includePrerelease: true })` are evaluated in this order
- **THEN** they give `0`, `-1`, `1` and `-1`

#### Scenario: A range of one comparator places a version by its operator

- **WHEN** `compareToRange("1.2.3", ">1.2.3")`, `compareToRange("1.2.4", "<=1.2.3")`, `compareToRange("1.2.3", "1.2.3")`, `compareToRange("1.2.3", "*")` and `compareToRange("1.2.3", new Range(new Comparator(">=1.0.0")))` are evaluated in this order
- **THEN** they give `-1`, `1`, `0`, `0` and `0`

#### Scenario: The options are read as outside reads them

- **WHEN** `compareToRange("=2.0.0", "^1.0.0", true)`, `compareToRange("=2.0.0", "^1.0.0")`, `compareToRange("1.2.3", "blerg")` and `compareToRange(new SemVer("0.1.0"), "^1.0.0")` are evaluated in this order
- **THEN** they give `1`, a thrown `TypeError` with the message `"Invalid Version: =2.0.0"`, a thrown `TypeError` with the message `"Invalid comparator: blerg"` and `-1`

## MODIFIED Requirements

### Requirement: A version is outside a range

`outside(version, range, hilo, options)` of `semver/ranges/outside` reads `new SemVer(version, options)` and `new Range(range, options)`, which may throw; any `hilo` other than `>` and `<` throws a `TypeError` with the message `Must provide a hilo val of "<" or ">"`. With `>` it tells whether the version is above the range: a version that each comparator of some set tests true, as `test` of a `Comparator` tests it, gives `false`, so that a prerelease within the bounds of a set is not outside the range even where the set does not admit it; otherwise, in each set, with a comparator of any version read as `>=0.0.0`, take the comparator with the highest version and the one with the lowest, the first of equal ones; the result is `false` when the highest has the operator `>` or `>=`, when the lowest has the operator none or `>` and the version is at most its version, or when the lowest has the operator `>=` and the version is below it; and `true` when no set gives `false`. With `<` it tells whether the version is below the range, by the same rule with each direction turned around.

#### Scenario: A version above every version of a range is outside it

- **WHEN** `outside("2.0.0", "^1.0.0", ">")`, `outside("1.5.0", "^1.0.0", ">")`, `outside("3.0.0", ">=1.0.0", ">")`, `outside("1.0.0", "<1.0.0", ">")` and `outside("2.0.0", "<1.0.0 || >=3.0.0", ">")` are evaluated in this order
- **THEN** they give `true`, `false`, `false`, `true` and `false`

#### Scenario: A version below every version of a range is outside it

- **WHEN** `outside("0.9.0", "^1.0.0", "<")`, `outside("1.0.0", "^1.0.0", "<")`, `outside("0.0.1", "1.x || >=2.0.0", "<")` and `outside("1.2.3", ">1.5.0", "blerg")` are evaluated in this order
- **THEN** they give `true`, `false`, `true` and a thrown `TypeError` with the message `"Must provide a hilo val of \"<\" or \">\""`

#### Scenario: A prerelease within the bounds of a set is not above the range

- **WHEN** `outside("1.5.0-beta", "^1.0.0", ">")`, `outside("1.0.5-beta", "~1.0.0", ">")`, `outside("2.0.0-beta", "^1.0.0", ">")`, `outside("1.5.0-beta", "<1.0.0 || >=2.0.0", ">")` and `outside("3.0.0-beta", "1.x || 2.x", ">")` are evaluated in this order
- **THEN** they give `false`, `false`, `true`, `false` and `true`

#### Scenario: A prerelease within the bounds of a set is not below the range

- **WHEN** `outside("1.5.0-beta", "^1.0.0", "<")`, `outside("1.2.3-beta", ">=1.0.0 <1.2.3", "<")`, `outside("1.0.0-beta", "^1.0.0", "<")`, `outside("1.5.0-beta", ">=1.2.0 <2.0.0 || >=3.0.0", "<")` and `outside("1.5.0-beta", "^1.0.0", "<", { includePrerelease: true })` are evaluated in this order
- **THEN** they give `false`, `false`, `true`, `false` and `false`

### Requirement: A version is higher or lower than a range

`gtr(version, range, options)` of `semver/ranges/gtr` returns `outside(version, range, ">", options)`, and `ltr(version, range, options)` of `semver/ranges/ltr` returns `outside(version, range, "<", options)`.

#### Scenario: A version is higher or lower than every version of a range

- **WHEN** `gtr("2.0.0", "^1.0.0")`, `gtr("1.0.0", "^1.0.0")`, `ltr("0.9.0", "^1.0.0")` and `ltr("2.0.0", "^1.0.0")` are evaluated in this order
- **THEN** they give `true`, `false`, `true` and `false`

#### Scenario: A prerelease inside a range is neither higher nor lower

- **WHEN** `gtr("1.5.0-beta", "^1.0.0")`, `ltr("1.5.0-beta", "^1.0.0")`, `gtr("1.2.3-beta", ">=1.0.0 <1.2.3")`, `ltr("0.9.0-beta", "^1.0.0")` and `gtr("2.0.0-beta", "^1.0.0")` are evaluated in this order
- **THEN** they give `false`, `false`, `false`, `true` and `true`
