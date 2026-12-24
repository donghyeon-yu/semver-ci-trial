## MODIFIED Requirements

### Requirement: Identifiers are compared

`compareIdentifiers(a, b)` of `semver/internal/identifiers` takes two identifiers, each a text or a number, and returns `-1`, `0` or `1` as `a` comes before, with or after `b`. Two numbers compare by value. Otherwise, when both, written as texts, are made of the digits `0` to `9` only, they compare exactly as the numbers they write, however many digits they have: without the zeros they start with, the one with fewer digits comes first, and two with as many digits compare digit by digit; when only one of them is, that one comes first; and when neither is, they are equal when they are the same text and otherwise compare as texts, code unit by code unit, as the operator `<` compares them. `rcompareIdentifiers(a, b)` returns `compareIdentifiers(b, a)`.

#### Scenario: Identifiers of digits compare as numbers

- **WHEN** `compareIdentifiers("2", "10")`, `compareIdentifiers(10, 2)`, `compareIdentifiers("01", 1)`, `compareIdentifiers(1, 1)` and `compareIdentifiers("20261219093015124", "20261219093015123")` are evaluated in this order
- **THEN** they give `-1`, `1`, `0`, `0` and `1`

#### Scenario: An identifier of digits comes before one with other characters

- **WHEN** `compareIdentifiers("999", "alpha")`, `compareIdentifiers("beta", "1")`, `compareIdentifiers("alpha", "beta")`, `compareIdentifiers("beta", "Beta")`, `rcompareIdentifiers("alpha", "beta")` and `rcompareIdentifiers("0", "0")` are evaluated in this order
- **THEN** they give `-1`, `1`, `-1`, `1`, `1` and `0`

#### Scenario: Identifiers of more digits than a safe integer compare exactly

- **WHEN** `compareIdentifiers("9007199254740993", "9007199254740992")`, `compareIdentifiers("12345678901234567890", "12345678901234567891")`, `compareIdentifiers("100000000000000000000", "99999999999999999999")`, `compareIdentifiers("0009007199254740993", "9007199254740993")` and `rcompareIdentifiers("20261219093015124", "20261219093015123")` are evaluated in this order
- **THEN** they give `1`, `-1`, `1`, `0` and `-1`

#### Scenario: The zeros that an identifier of digits starts with do not count

- **WHEN** `compareIdentifiers("0010", "9")`, `compareIdentifiers("000", "0")`, `compareIdentifiers("007", "0007")` and `compareIdentifiers("00020261219093015123", "20261219093015124")` are evaluated in this order
- **THEN** they give `1`, `0`, `0` and `-1`

#### Scenario: A number compares exactly with a long text of digits

- **WHEN** `compareIdentifiers(9007199254740991, "9007199254740993")`, `compareIdentifiers("20261219093015123", 5)` and `compareIdentifiers(42, "00042")` are evaluated in this order
- **THEN** they give `-1`, `1` and `0`

### Requirement: Versions are ordered by precedence

`v.compare(other)` returns `-1`, `0` or `1` as `v` is lower than, equal to or higher than `other`. `other` is a `SemVer` or a text; a text equal to `v.version` gives `0`, and any other text is read as a `SemVer` with the options of `v`, which may throw. Two versions with the same `version` are equal, so build metadata does not count. Otherwise `v.compareMain(other)` decides when it is not `0`, and `v.comparePre(other)` when it is. `compareMain` compares the major, then the minor, then the patch numbers. `comparePre` gives `0` when neither has a prerelease, and a version without a prerelease is higher than one with; two prereleases compare identifier by identifier from the first, by `compareIdentifiers` where they differ, and when one runs out first it is lower. Both read a text as `compare` does.

#### Scenario: Major, minor and patch numbers are compared first

- **WHEN** after `const v = new SemVer("1.2.3");`, `v.compare("1.2.4")`, `v.compare("1.10.0")`, `v.compare("0.9.9")`, `v.compare("1.2.3+build")`, `v.compareMain("1.2.3-pre")`, `v.compare("=1.2.3")` and `new SemVer("1.2.3", true).compare("=1.2.3")` are evaluated in this order
- **THEN** they give `-1`, `-1`, `1`, `0`, `0`, a thrown `TypeError` with the message `"Invalid Version: =1.2.3"` and `0`

#### Scenario: A prerelease is lower than its release

- **WHEN** `new SemVer("1.0.0-alpha").compare("1.0.0-alpha.1")`, `new SemVer("1.0.0-alpha.1").compare("1.0.0-alpha.beta")`, `new SemVer("1.0.0-beta.11").compare("1.0.0-beta.2")`, `new SemVer("1.0.0-rc.1").compare("1.0.0")` and `new SemVer("1.2.3-alpha.0.pr.1").comparePre("9.9.9-alpha.0.pr.1")` are evaluated in this order
- **THEN** they give `-1`, `-1`, `1`, `-1` and `0`

#### Scenario: Prerelease numbers of more digits than a safe integer are ordered by value

- **WHEN** `new SemVer("2.4.0-nightly.20261219093015124").compare("2.4.0-nightly.20261219093015123")`, `new SemVer("2.4.0-nightly.20261219093015123").compare("2.4.0-nightly.20261219093015124")`, `new SemVer("1.0.0-9007199254740993").compare("1.0.0-9007199254740992")` and `new SemVer("1.0.0-99999999999999999999").compare("1.0.0-100000000000000000000")` are evaluated in this order
- **THEN** they give `1`, `-1`, `1` and `-1`

#### Scenario: A long prerelease number keeps its place among other identifiers

- **WHEN** `new SemVer("1.0.0-99999999999999999999").compare("1.0.0-alpha")`, `new SemVer("1.0.0-alpha.99999999999999999999").compare("1.0.0-alpha.100000000000000000000")`, `new SemVer("1.0.0-20261219093015123").compare("1.0.0-20261219093015123.1")` and `new SemVer("1.0.0-20261219093015124").compare("1.0.0-20261219093015123.1")` are evaluated in this order
- **THEN** they give `-1`, `-1`, `-1` and `1`

### Requirement: Versions are compared and sorted with their build metadata

`compareBuild(a, b, loose)` of `semver/functions/compare-build` reads both as `compare` does and returns `a.compare(b)`, or, when that is `0`, `a.compareBuild(b)`. `sort(list, loose)` of `semver/functions/sort` sorts the array in place by `compareBuild` and returns it, and `rsort(list, loose)` of `semver/functions/rsort` sorts it the other way round.

#### Scenario: Equal versions are ordered by their build metadata

- **WHEN** `compareBuild("1.0.0+0", "1.0.0")`, `compareBuild("1.0.0", "1.0.0+0")`, `compareBuild("1.0.1", "1.0.0+9")` and `compareBuild("1.0.0+1.0", "1.0.0+1")` are evaluated in this order
- **THEN** they give `1`, `-1`, `1` and `1`

#### Scenario: A list is sorted in place

- **WHEN** after `const list = ["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"];`, `sort(list) === list`, `list` and `rsort(["1.2.3+1", "1.2.3+0", "1.2.3", "5.9.6", "0.1.2"])` are evaluated in this order
- **THEN** they give `true`, `["0.1.2", "1.2.3", "1.2.3+0", "1.2.3+1", "5.9.6"]` and `["5.9.6", "1.2.3+1", "1.2.3+0", "1.2.3", "0.1.2"]`

#### Scenario: Nightlies numbered past a safe integer are sorted

- **WHEN** `sort(["2.4.0-nightly.20261219093015124", "2.4.0-nightly.20261219093015122", "2.4.0-nightly.20261219093015123"])` and `rsort(["2.4.0-nightly.20261219093015123", "2.4.0-nightly.20261219093015124", "2.4.0"])` are evaluated in this order
- **THEN** they give `["2.4.0-nightly.20261219093015122", "2.4.0-nightly.20261219093015123", "2.4.0-nightly.20261219093015124"]` and `["2.4.0", "2.4.0-nightly.20261219093015124", "2.4.0-nightly.20261219093015123"]`

#### Scenario: Build numbers past a safe integer are ordered by value

- **WHEN** `compareBuild("1.0.0+20261219093015124", "1.0.0+20261219093015123")`, `compareBuild("1.0.0+build.9007199254740993", "1.0.0+build.9007199254740992")` and `rsort(["1.0.0+20261219093015123", "1.0.0+20261219093015124"])` are evaluated in this order
- **THEN** they give `1`, `1` and `["1.0.0+20261219093015124", "1.0.0+20261219093015123"]`
