## MODIFIED Requirements

### Requirement: The parts of a version are read

`major(version, loose)`, `minor(version, loose)` and `patch(version, loose)`, each of the module `semver/functions/<its name>`, return that number of `new SemVer(version, loose)`, which throws for a text that is not a version. `prerelease(version, options)` of `semver/functions/prerelease` returns the `prerelease` array of `parse(version, options)` when it holds identifiers, and `null` when it is empty or the text is not a version. `build(version, options)` of `semver/functions/build`, which the package also exports from its root, returns in the same way the `build` array of `parse(version, options)`, whose identifiers are texts as they are written.

#### Scenario: The numbers of a version are read

- **WHEN** `major(" v8.2.3 ")`, `minor("1.2.3")`, `patch("1.2.3-4")`, `major("=21.2.3", true)` and `major("1.2")` are evaluated in this order
- **THEN** they give `8`, `2`, `3`, `21` and a thrown `TypeError` with the message `"Invalid Version: 1.2"`

#### Scenario: The prerelease of a version is read

- **WHEN** `prerelease("1.2.2-alpha.1")`, `prerelease("0.6.1beta", true)`, `prerelease("1.0.0")` and `prerelease("~2.0.0-alpha.1")` are evaluated in this order
- **THEN** they give `["alpha", 1]`, `["beta"]`, `null` and `null`

#### Scenario: The build metadata of a version is read

- **WHEN** `build("3.4.1+sha.5114f85")`, `build("1.2.3-beta.1+exp.sha.5114f85")` and `build(" v1.2.3+build.5 ")` are evaluated in this order
- **THEN** they give `["sha", "5114f85"]`, `["exp", "sha", "5114f85"]` and `["build", "5"]`

#### Scenario: Build identifiers stay texts as they are written

- **WHEN** `build("1.2.3+001.0010")`, `build("1.2.3+" + "9".repeat(20))` and `build("1.2.3+build.-1")` are evaluated in this order
- **THEN** they give `["001", "0010"]`, `["99999999999999999999"]` and `["build", "-1"]`

#### Scenario: A version without build metadata gives null

- **WHEN** `build("1.2.3")`, `build("1.2.3-beta")`, `build("not a version")`, `build("1.2+build")` and `build("~1.2.3+build")` are evaluated in this order
- **THEN** they give `null`, `null`, `null`, `null` and `null`

#### Scenario: The build metadata of a loose version is read with the options

- **WHEN** `build("=1.2.3+b.1", true)`, `build("=1.2.3+b.1")`, `build("01.2.3+b.1", { loose: true })` and `build("1.2.3foo+b.1", true)` are evaluated in this order
- **THEN** they give `["b", "1"]`, `null`, `["b", "1"]` and `["b", "1"]`

#### Scenario: The build metadata of a SemVer is read

- **WHEN** after `const v = new SemVer("1.2.3+build.5");`, `build(v)`, `build(v) === v.build`, `build(new SemVer("1.2.3"))` and `build(new SemVer("=1.2.3+b", true), false)` are evaluated in this order
- **THEN** they give `["build", "5"]`, `true`, `null` and `["b"]`
