## ADDED Requirements

### Requirement: An error names with a code what could not be read

Each `TypeError` that the requirements above say `new SemVer`, `new Comparator`, `new Range`, `cmp`, `outside` and the `intersects` of a `Comparator` or of a `Range` throw has a property `code`, a text that names what was wrong, and keeps the message that those requirements give it: `ERR_INVALID_VERSION` for each error of `new SemVer`, wherever the version is read; `ERR_INVALID_COMPARATOR` for `Invalid comparator: <the text>`; `ERR_INVALID_RANGE` for `Invalid SemVer Range: <raw>`; `ERR_INVALID_OPERATOR` for `Invalid operator: <op>` of `cmp` and for the error of `outside` about its `hilo`; and `ERR_INVALID_ARG_TYPE`, the code that Node gives an argument of a wrong type, for `a Comparator is required` and `a Range is required`. A function that lets such an error through, as `parse` with `throwErrors`, `diff`, `compare`, `toComparators`, `minVersion` and `intersects` of `semver/ranges/intersects` do, throws it with its code. The `Error`s that `inc` throws have no code.

#### Scenario: A value that is not a text or a text that is too long has the code of a version

- **WHEN** `new SemVer(1.2)`, `new SemVer(null)` and `new SemVer("1".repeat(254) + ".0.0")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid version. Must be a string. Got type \"number\"."`, a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid version. Must be a string. Got type \"object\"."` and a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"version is longer than 256 characters"`

#### Scenario: A text not in the form of a version has the code of a version

- **WHEN** `new SemVer("1.2")`, `new SemVer("=1.2.3")` and `new SemVer("1.2.3foo", { loose: false })` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: 1.2"`, a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: =1.2.3"` and a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: 1.2.3foo"`

#### Scenario: Each number that is too large has the code of a version

- **WHEN** `new SemVer("9007199254740992.0.0")`, `new SemVer("0.9007199254740992.0")`, `new SemVer("0.0.9007199254740992")` and `new SemVer("0.0.1", true).compare("0.0.9007199254740992")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid major version"`, a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid minor version"`, a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid patch version"` and a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid patch version"`

#### Scenario: A comparator that cannot be read has the code of a comparator

- **WHEN** `new Comparator("foo bar baz")`, `new Comparator(">=01.2.3")` and `new Range("1.2.3 || blerg")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: foo bar baz"`, a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: >=01.2.3"` and a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: blerg"`

#### Scenario: A loose comparator that cannot be read has the code of a comparator

- **WHEN** `new Comparator(">=1.2.3 junk", true)`, `new Comparator("~1.2.3", { loose: true })` and `new Comparator("1.2.3 || 2.0.0")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: >=1.2.3 junk"`, a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: ~1.2.3"` and a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: 1.2.3 || 2.0.0"`

#### Scenario: A comparator or a range that holds a version too large has the code of a version

- **WHEN** `new Comparator(">=9007199254740992.0.0")`, `new Range("^1.2.3 || 9007199254740992.0.0")` and `new Range("<=1.2.3 9007199254740992.0.0", true)` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid major version"`, a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid major version"` and a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid major version"`

#### Scenario: A range left without a set has the code of a range

- **WHEN** `new Range("sadf||asdf", { loose: true })`, `new Range("bad ^x bad", true)` and `new Range("1.2.3-dev= 1", true)` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_RANGE` and the message `"Invalid SemVer Range: sadf||asdf"`, a thrown `TypeError` with the code `ERR_INVALID_RANGE` and the message `"Invalid SemVer Range: bad ^x bad"` and a thrown `TypeError` with the code `ERR_INVALID_RANGE` and the message `"Invalid SemVer Range: 1.2.3-dev= 1"`

#### Scenario: An operator that is not known has the code of an operator

- **WHEN** `cmp("1.2.3", "a frog", "4.5.6")`, `cmp("1.2.3", "=>", "4.5.6")`, `outside("1.2.3", ">1.5.0", "blerg")` and `outside("1.2.3", ">1.5.0", ">=")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_OPERATOR` and the message `"Invalid operator: a frog"`, a thrown `TypeError` with the code `ERR_INVALID_OPERATOR` and the message `"Invalid operator: =>"`, a thrown `TypeError` with the code `ERR_INVALID_OPERATOR` and the message `"Must provide a hilo val of \"<\" or \">\""` and a thrown `TypeError` with the code `ERR_INVALID_OPERATOR` and the message `"Must provide a hilo val of \"<\" or \">\""`

#### Scenario: An argument that is not a comparator or a range has the code of a wrong type

- **WHEN** `new Comparator(">=1.2.3").intersects("1.2.3")`, `new Range("1.0.0").intersects(">=1.0.0")` and `new Range("1.0.0").intersects(new Comparator("1.0.0"))` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_ARG_TYPE` and the message `"a Comparator is required"`, a thrown `TypeError` with the code `ERR_INVALID_ARG_TYPE` and the message `"a Range is required"` and a thrown `TypeError` with the code `ERR_INVALID_ARG_TYPE` and the message `"a Range is required"`

#### Scenario: A function on versions that lets an error through keeps its code

- **WHEN** `parse("bad", null, true)`, `diff("1.2.3", "1.2")`, `compare("=1.2.3", "1.2.3")` and `major("1.2")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: bad"`, a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: 1.2"`, a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: =1.2.3"` and a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: 1.2"`

#### Scenario: A function on ranges that lets an error through keeps its code

- **WHEN** `toComparators("1.2.3 || blerg")`, `minVersion("blerg")`, `intersects("1.x", "sadf||asdf", true)` and `gtr("1.2", "^1.0.0")` are evaluated in this order
- **THEN** they give a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: blerg"`, a thrown `TypeError` with the code `ERR_INVALID_COMPARATOR` and the message `"Invalid comparator: blerg"`, a thrown `TypeError` with the code `ERR_INVALID_RANGE` and the message `"Invalid SemVer Range: sadf||asdf"` and a thrown `TypeError` with the code `ERR_INVALID_VERSION` and the message `"Invalid Version: 1.2"`

#### Scenario: The errors of an increment have no code

- **WHEN** after `let thrown = null; try { new SemVer("1.2.3").inc("fake"); } catch (error) { thrown = error; }`, `thrown.name`, `thrown.message` and `thrown.code` are evaluated in this order
- **THEN** they give `"Error"`, `"invalid increment argument: fake"` and `undefined`
