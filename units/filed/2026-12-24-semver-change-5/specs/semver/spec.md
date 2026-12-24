## ADDED Requirements

### Requirement: The next version of each release type is named

`nextVersions(version, options, identifier)` of `semver/functions/next-versions`, which the package also exports from its root, returns an object that has, for each type of `RELEASE_TYPES` in its order, that type as a key with the value `inc(version, type, options, identifier)`. So a type that `inc` cannot apply to the version, and each type of a text that is not a version, has the value `null`; and, as for `inc`, `options` given as a text is the identifier and `identifier` is then the base.

#### Scenario: Each release type gives its next version

- **WHEN** `nextVersions("1.2.3-beta.1")` and `Object.keys(nextVersions("1.2.3"))` are evaluated in this order
- **THEN** they give `{ major: "2.0.0", premajor: "2.0.0-0", minor: "1.3.0", preminor: "1.3.0-0", patch: "1.2.3", prepatch: "1.2.4-0", prerelease: "1.2.3-beta.2", release: "1.2.3" }` and `["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease", "release"]`

#### Scenario: A release type that does not apply gives null

- **WHEN** `nextVersions("1.2.3").release`, `nextVersions("1.2.3").patch` and `nextVersions("not a version")` are evaluated in this order
- **THEN** they give `null`, `"1.2.4"` and `{ major: null, premajor: null, minor: null, preminor: null, patch: null, prepatch: null, prerelease: null, release: null }`

#### Scenario: An identifier names the prereleases

- **WHEN** `nextVersions("1.2.3", "rc")` and `nextVersions("1.2.3", { loose: false }, "rc").prepatch` are evaluated in this order
- **THEN** they give `{ major: "2.0.0", premajor: "2.0.0-rc.0", minor: "1.3.0", preminor: "1.3.0-rc.0", patch: "1.2.4", prepatch: "1.2.4-rc.0", prerelease: "1.2.4-rc.0", release: null }` and `"1.2.4-rc.0"`

#### Scenario: A base follows an identifier given in place of the options

- **WHEN** `nextVersions("1.2.3", "rc", "1").premajor`, `nextVersions("1.2.3", "rc", "1").prerelease` and `nextVersions("1.2.3-rc.4", "rc", "1").prerelease` are evaluated in this order
- **THEN** they give `"2.0.0-rc.1"`, `"1.2.4-rc.1"` and `"1.2.3-rc.5"`

#### Scenario: The options are read as inc reads them

- **WHEN** `nextVersions("=1.2.3", true).patch`, `nextVersions("=1.2.3").patch` and `nextVersions("=1.2.3-beta.1", { loose: true }).release` are evaluated in this order
- **THEN** they give `"1.2.4"`, `null` and `"1.2.3"`

#### Scenario: The version given does not change

- **WHEN** after `const v = new SemVer("1.2.3-beta.1+build.5"); const next = nextVersions(v);`, `next.major`, `next.release`, `v.version` and `v.raw` are evaluated in this order
- **THEN** they give `"2.0.0"`, `"1.2.3"`, `"1.2.3-beta.1"` and `"1.2.3-beta.1+build.5"`

## MODIFIED Requirements

### Requirement: The constants of the package are named

`semver/internal/constants` exports `SEMVER_SPEC_VERSION`, the text `"2.0.0"`; `RELEASE_TYPES`, the array `["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease", "release"]`; `MAX_LENGTH`, `256`, the most characters of a version text; `MAX_SAFE_INTEGER`, the value of `Number.MAX_SAFE_INTEGER`; `MAX_SAFE_COMPONENT_LENGTH`, `16`, the most digits of a number that `coerce` reads; `MAX_SAFE_BUILD_LENGTH`, `250`, which is `MAX_LENGTH` less 6; and `WHITESPACE_CHARACTERS`, an array of each character from U+0000 to U+FFFF that the class `\s` of a regular expression matches, each a text of one character, in the order of their codes.

#### Scenario: The spec version, the release types and the limits are named

- **WHEN** `SEMVER_SPEC_VERSION`, `RELEASE_TYPES` and `[MAX_LENGTH, MAX_SAFE_INTEGER, MAX_SAFE_COMPONENT_LENGTH, MAX_SAFE_BUILD_LENGTH]` are evaluated in this order
- **THEN** they give `"2.0.0"`, `["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease", "release"]` and `[256, 9007199254740991, 16, 250]`

#### Scenario: The whitespace characters are those of the class of whitespace

- **WHEN** `WHITESPACE_CHARACTERS.length`, `WHITESPACE_CHARACTERS.slice(0, 6)` and `WHITESPACE_CHARACTERS.slice(-4)` are evaluated in this order
- **THEN** they give `25`, `["\t", "\n", "\u000b", "\f", "\r", " "]` and `["\u202f", "\u205f", "\u3000", "\ufeff"]`

### Requirement: A version is truncated to a release type

`truncate(version, truncation, options)` of `semver/functions/truncate` returns `null` when `truncation` is `release` or is not one of `RELEASE_TYPES`. Otherwise it reads a new version with `parse` from the `version` of a `SemVer`, or from a text, with the options, so the version given does not change, and returns `null` when that is `null`. For a type that starts with `pre` it returns the `version` of what it read. For `major`, `minor` and `patch` it removes the prerelease; `major` also sets the minor and patch numbers to `0` and `minor` the patch number, and it returns the version so written.

#### Scenario: A version is cut down to a release type

- **WHEN** `truncate("1.2.3-foo", "patch")`, `truncate("1.2.3", "minor")`, `truncate("4.5.6-rc2+dadb0d", "major")`, `truncate("4.5.6-rc2+dadb0d", "prerelease")` and `truncate("4.5.6+dadb0d", "premajor")` are evaluated in this order
- **THEN** they give `"1.2.3"`, `"1.2.0"`, `"4.0.0"`, `"4.5.6-rc2"` and `"4.5.6"`

#### Scenario: A wrong type or version gives null

- **WHEN** `truncate("1.2.3", "fake")`, `truncate("1.2.3", "release")`, `truncate("fake", "major")` and `truncate(Object.freeze(new SemVer("1.2.3-beta")), "minor")` are evaluated in this order
- **THEN** they give `null`, `null`, `null` and `"1.2.0"`
