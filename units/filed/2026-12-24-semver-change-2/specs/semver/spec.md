## MODIFIED Requirements

### Requirement: The constants of the package are named

`semver/internal/constants` exports `SEMVER_SPEC_VERSION`, the text `"2.0.0"`; `RELEASE_TYPES`, the array `["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease", "release"]`, the release types that `inc` takes other than `pre`; `MAX_LENGTH`, `256`, the most characters of a version text; `MAX_SAFE_INTEGER`, the value of `Number.MAX_SAFE_INTEGER`; `MAX_SAFE_COMPONENT_LENGTH`, `16`, the most digits of a number that `coerce` reads; `MAX_SAFE_BUILD_LENGTH`, `250`, which is `MAX_LENGTH` less 6; and `WHITESPACE_CHARACTERS`, an array of each character from U+0000 to U+FFFF that the class `\s` of a regular expression matches, each a text of one character, in the order of their codes.

#### Scenario: The spec version, the release types and the limits are named

- **WHEN** `SEMVER_SPEC_VERSION`, `RELEASE_TYPES` and `[MAX_LENGTH, MAX_SAFE_INTEGER, MAX_SAFE_COMPONENT_LENGTH, MAX_SAFE_BUILD_LENGTH]` are evaluated in this order
- **THEN** they give `"2.0.0"`, `["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease", "release"]` and `[256, 9007199254740991, 16, 250]`

#### Scenario: The whitespace characters are those of the class of whitespace

- **WHEN** `WHITESPACE_CHARACTERS.length`, `WHITESPACE_CHARACTERS.slice(0, 6)` and `WHITESPACE_CHARACTERS.slice(-4)` are evaluated in this order
- **THEN** they give `25`, `["\t", "\n", "\u000b", "\f", "\r", " "]` and `["\u202f", "\u205f", "\u3000", "\ufeff"]`

### Requirement: A version is truncated to a release type

`truncate(version, truncation, options)` of `semver/functions/truncate` returns `null` when `truncation` is not one of `RELEASE_TYPES`. Otherwise it reads a new version with `parse` from the `version` of a `SemVer`, or from a text, with the options, so the version given does not change, and returns `null` when that is `null`. For a type that starts with `pre` it returns the `version` of what it read. For `major`, `minor`, `patch` and `release` it removes the prerelease; `major` also sets the minor and patch numbers to `0` and `minor` the patch number, and it returns the version so written.

#### Scenario: A version is cut down to a release type

- **WHEN** `truncate("1.2.3-foo", "patch")`, `truncate("1.2.3", "minor")`, `truncate("4.5.6-rc2+dadb0d", "major")`, `truncate("4.5.6-rc2+dadb0d", "prerelease")` and `truncate("4.5.6+dadb0d", "premajor")` are evaluated in this order
- **THEN** they give `"1.2.3"`, `"1.2.0"`, `"4.0.0"`, `"4.5.6-rc2"` and `"4.5.6"`

#### Scenario: A wrong type or version gives null

- **WHEN** `truncate("1.2.3", "fake")`, `truncate("1.2.3", "pre")`, `truncate("fake", "major")` and `truncate(Object.freeze(new SemVer("1.2.3-beta")), "minor")` are evaluated in this order
- **THEN** they give `null`, `null`, `null` and `"1.2.0"`

#### Scenario: A version is cut down to its release

- **WHEN** `truncate("2.0.0-rc.3", "release")`, `truncate("4.5.6-rc2+dadb0d", "release")`, `truncate("1.2.3", "release")` and `truncate("0.0.1-0", "release")` are evaluated in this order
- **THEN** they give `"2.0.0"`, `"4.5.6"`, `"1.2.3"` and `"0.0.1"`

#### Scenario: A version is cut down to its release with the options

- **WHEN** `truncate("=1.2.3-beta", "release", true)`, `truncate("=1.2.3-beta", "release")`, `truncate("1.2.3-beta", "release", { includePrerelease: true })` and `truncate("1.2.3-beta.01", "release", { loose: true })` are evaluated in this order
- **THEN** they give `"1.2.3"`, `null`, `"1.2.3"` and `"1.2.3"`

#### Scenario: Cutting a version down to its release leaves the version given as it was

- **WHEN** after `const v = new SemVer("2.0.0-rc.3+build.9");`, `truncate(v, "release")`, `v.version`, `v.prerelease` and `v.raw` are evaluated in this order
- **THEN** they give `"2.0.0"`, `"2.0.0-rc.3"`, `["rc", 3]` and `"2.0.0-rc.3+build.9"`

#### Scenario: Each release type of the list is taken

- **WHEN** `RELEASE_TYPES.map((type) => truncate("1.2.3-rc.1+b", type))` and `RELEASE_TYPES.map((type) => truncate("1.2.3", type))` are evaluated in this order
- **THEN** they give `["1.0.0", "1.2.3-rc.1", "1.2.0", "1.2.3-rc.1", "1.2.3", "1.2.3-rc.1", "1.2.3-rc.1", "1.2.3"]` and `["1.0.0", "1.2.3", "1.2.0", "1.2.3", "1.2.3", "1.2.3", "1.2.3", "1.2.3"]`
