## MODIFIED Requirements

### Requirement: A prerelease is incremented

With `premajor`, `preminor` and `prepatch`, `inc` removes the prerelease, raises the version as `major`, `minor` and `patch` raise a version without a prerelease, and then increments as `pre` does. With `prerelease`, it raises the patch number as `patch` does when there is no prerelease, and then increments as `pre` does. With `pre`, where the base is `1` when `Number(identifierBase)` is neither `0` nor `NaN` and `0` otherwise: a version without a prerelease gets the prerelease `[base]`; otherwise the last identifier that is a number goes up by one, and when there is none, the base is added at the end. Then, when the identifier is given and not empty, the prerelease becomes `[identifier, base]`, or `[identifier]` when `identifierBase` is `false`, unless the prerelease starts with the identifiers of `identifier`, split at `.` and each equal by `compareIdentifiers`, and `Number` of the identifier after them is not `NaN`. Before it changes anything, `inc` with a release type that starts with `pre` throws an `Error` with the message `invalid increment argument: identifier is empty` when the identifier is empty and `identifierBase` is `false`, and `invalid identifier: <identifier>` when the identifier is not empty and `-` followed by it is not a prerelease as the version reads one in its mode. With `pre` and `identifierBase` `false`, a version whose prerelease has no number and is written as the identifier throws `invalid increment argument: identifier already exists`. With `pre`, and so with `prerelease` on a version that has a prerelease, when the identifier is given and the prerelease made comes before the prerelease that the version had, compared identifier by identifier as `comparePre` compares two prereleases, `inc` throws an `Error` with the message `invalid increment argument: prerelease <the identifiers made, joined by .> is lower than <the identifiers it had, joined by .>` and leaves the version as it was, so that an increment never makes a version lower.

#### Scenario: A prerelease is added or raised

- **WHEN** `new SemVer("1.2.3").inc("premajor").version`, `new SemVer("1.2.3").inc("preminor").version`, `new SemVer("1.2.3").inc("prepatch").version`, `new SemVer("1.2.3").inc("prerelease").version`, `new SemVer("1.2.4-0").inc("prerelease").version`, `new SemVer("1.2.3-alpha").inc("prerelease").version` and `new SemVer("1.2.3-alpha.1.beta").inc("prerelease").version` are evaluated in this order
- **THEN** they give `"2.0.0-0"`, `"1.3.0-0"`, `"1.2.4-0"`, `"1.2.4-0"`, `"1.2.4-1"`, `"1.2.3-alpha.0"` and `"1.2.3-alpha.2.beta"`

#### Scenario: A prerelease is named by an identifier

- **WHEN** `new SemVer("1.2.3").inc("prerelease", "beta").version`, `new SemVer("1.2.4-beta.0").inc("prerelease", "beta").version`, `new SemVer("1.2.4-alpha.3").inc("prerelease", "beta").version`, `new SemVer("1.2.3").inc("premajor", "rc", "1").version` and `new SemVer("1.2.3").inc("prerelease", "dev", false).version` are evaluated in this order
- **THEN** they give `"1.2.4-beta.0"`, `"1.2.4-beta.1"`, `"1.2.4-beta.0"`, `"2.0.0-rc.1"` and `"1.2.4-dev"`

#### Scenario: A wrong identifier throws and changes nothing

- **WHEN** after `const v = new SemVer("1.0.0");`, `v.inc("prerelease", "hot/mess")`, `v.version`, `new SemVer("1.2.3").inc("prerelease", "", false)` and `new SemVer("1.2.3-dev").inc("prerelease", "dev", false)` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid identifier: hot/mess"`, `"1.0.0"`, a thrown `Error` with the message `"invalid increment argument: identifier is empty"` and a thrown `Error` with the message `"invalid increment argument: identifier already exists"`

#### Scenario: An identifier that comes before the prerelease throws

- **WHEN** `new SemVer("1.2.4-rc.1").inc("prerelease", "beta")`, `new SemVer("1.2.4-beta.3").inc("pre", "alpha")` and `new SemVer("1.2.3-alpha.beta").inc("prerelease", "alpha")` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid increment argument: prerelease beta.0 is lower than rc.1"`, a thrown `Error` with the message `"invalid increment argument: prerelease alpha.0 is lower than beta.3"` and a thrown `Error` with the message `"invalid increment argument: prerelease alpha.0 is lower than alpha.beta"`

#### Scenario: An identifier without a base that comes before the prerelease throws

- **WHEN** `new SemVer("1.2.3-beta").inc("prerelease", "alpha", false)`, `new SemVer("1.2.3-rc.2").inc("prerelease", "beta", "1")` and `new SemVer("1.2.3-beta.1").inc("prerelease", "beta", false).version` are evaluated in this order
- **THEN** they give a thrown `Error` with the message `"invalid increment argument: prerelease alpha is lower than beta"`, a thrown `Error` with the message `"invalid increment argument: prerelease beta.1 is lower than rc.2"` and `"1.2.3-beta.2"`

#### Scenario: An increment that would go down leaves the version as it was

- **WHEN** after `const v = new SemVer("1.2.4-rc.1+build.7"); let thrown = null; try { v.inc("prerelease", "beta"); } catch (error) { thrown = error; }`, `thrown.message`, `v.version`, `v.prerelease`, `v.raw` and `v.inc("prerelease", "rc").version` are evaluated in this order
- **THEN** they give `"invalid increment argument: prerelease beta.0 is lower than rc.1"`, `"1.2.4-rc.1"`, `["rc", 1]`, `"1.2.4-rc.1+build.7"` and `"1.2.4-rc.2"`

#### Scenario: An identifier that comes after the prerelease is taken

- **WHEN** `new SemVer("1.2.4-beta.3").inc("prerelease", "rc").version`, `new SemVer("1.2.4-1").inc("prerelease", "alpha").version`, `new SemVer("1.2.4-alpha.1").inc("pre", "alpha.beta").version` and `new SemVer("1.2.4-rc.1").inc("prerelease").version` are evaluated in this order
- **THEN** they give `"1.2.4-rc.0"`, `"1.2.4-alpha.0"`, `"1.2.4-alpha.beta.0"` and `"1.2.4-rc.2"`

#### Scenario: An increment without an identifier never goes down

- **WHEN** `new SemVer("1.2.4-rc.1").inc("pre").version`, `new SemVer("1.2.4-beta").inc("pre").version`, `new SemVer("1.2.4-alpha.9").inc("prerelease", "alpha").version` and `new SemVer("1.2.4-alpha.beta").inc("prerelease").version` are evaluated in this order
- **THEN** they give `"1.2.4-rc.2"`, `"1.2.4-beta.0"`, `"1.2.4-alpha.10"` and `"1.2.4-alpha.beta.0"`

#### Scenario: A release type that raises the version takes any identifier

- **WHEN** `new SemVer("1.2.4-rc.1").inc("prepatch", "beta").version`, `new SemVer("1.2.0-rc.1").inc("preminor", "alpha").version` and `new SemVer("2.0.0-rc.1").inc("premajor", "beta").version` are evaluated in this order
- **THEN** they give `"1.2.5-beta.0"`, `"1.3.0-alpha.0"` and `"3.0.0-beta.0"`

### Requirement: A version text is incremented

`inc(version, release, options, identifier, identifierBase)` of `semver/functions/inc` reads a new `SemVer` from the `version` of a `SemVer`, or from a text, with the options, so the version given does not change; it increments that with `inc(release, identifier, identifierBase)` and returns its `version`, or `null` when reading or incrementing throws. When `options` is a text, it is the identifier, the argument after it is the base, and there are no options.

#### Scenario: A text is incremented to a new text

- **WHEN** `inc("1.2.3", "minor")`, `inc("=1.2.3", "patch", true)`, `inc("1.2.3", "prerelease", "beta")`, `inc("1.2.3", "premajor", "rc", "1")` and `inc("1.2.3", "prerelease", { loose: false }, "dev", false)` are evaluated in this order
- **THEN** they give `"1.3.0"`, `"1.2.4"`, `"1.2.4-beta.0"`, `"2.0.0-rc.1"` and `"1.2.4-dev"`

#### Scenario: A version that cannot be incremented gives null

- **WHEN** after `const v = new SemVer("1.2.3");`, `inc("bad", "patch")`, `inc("1.2.3", "fake")`, `inc(v, "major")` and `v.version` are evaluated in this order
- **THEN** they give `null`, `null`, `"2.0.0"` and `"1.2.3"`

#### Scenario: A prerelease that would go down gives null

- **WHEN** `inc("1.2.4-rc.1", "prerelease", "beta")`, `inc("1.2.4-rc.1", "prerelease", "rc")`, `inc("1.2.4-rc.1", "prepatch", "beta")` and `inc("1.2.4-beta.2", "prerelease", { loose: true }, "alpha", false)` are evaluated in this order
- **THEN** they give `null`, `"1.2.4-rc.2"`, `"1.2.5-beta.0"` and `null`
