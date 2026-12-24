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
