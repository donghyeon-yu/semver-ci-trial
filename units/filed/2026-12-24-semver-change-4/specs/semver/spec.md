## MODIFIED Requirements

### Requirement: A hyphen range is read as two bounds

A part that is two partial versions, as an x-range has them, separated by whitespace, `-` and whitespace, is rewritten into a lower and an upper bound. The lower bound is none when the first part of the first version is `x`, `X` or `*`; `>=M.0.0` when its minor part is missing or an x; `>=M.m.0` when its patch part is; and otherwise `>=` followed by the first version as it is written, its prefix of `v`, `=` and whitespace included; with `includePrerelease`, `-0` is added to a lower bound unless it is that version and the version has a prerelease. The upper bound is none when the first part of the second version is an x; `<M+1.0.0-0` when its minor part is missing or an x; `<M.m+1.0-0` when its patch part is; `<=M.m.p-` and the prerelease when it has a prerelease; `<M.m.p+1-0` with `includePrerelease`; and otherwise `<=` followed by the second version as it is written. So a version written with `=` gives a bound such as `>==1.2.3`, which is not a comparator.

#### Scenario: Two versions joined by a hyphen are bounds

- **WHEN** `new Range("1.2.3 - 2.3.4").range`, `new Range("1.2 - 3.4.5").range`, `new Range("1.2.3 - 3.4").range`, `new Range("1.2.3 - 3").range`, `new Range("* - 2").range`, `new Range("1.2.3-pre - 2.0.0-pre").range` and `new Range("1.2.3 - 2.3.4", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.3 <=2.3.4"`, `">=1.2.0 <=3.4.5"`, `">=1.2.3 <3.5.0-0"`, `">=1.2.3 <4.0.0-0"`, `"<3.0.0-0"`, `">=1.2.3-pre <=2.0.0-pre"` and `">=1.2.3-0 <2.3.5-0"`

#### Scenario: A bound keeps the prefix of its version

- **WHEN** `new Range("v1.2.3 - v2.0.0-a").range` and `new Range("=1.2.3 - 2")` are evaluated in this order
- **THEN** they give `">=1.2.3 <=2.0.0-a"` and a thrown `TypeError` with the message `"Invalid comparator: >==1.2.3"`

### Requirement: A tilde range allows changes of the patch number

A comparator of `~` or `~>` followed by a partial version is rewritten: a first part that is an x gives any version; otherwise a missing or x minor part gives `>=M.0.0 <M+1.0.0-0`, whatever follows; otherwise a missing or x patch part gives `>=M.m.0 <M.m+1.0-0`; and `~M.m.p` is `>=M.m.p <M.m+1.0-0`, with the prerelease of the version kept in the lower bound. With `includePrerelease`, `-0` is added to the lower bound when the minor or the patch part is missing or an x.

#### Scenario: A tilde range keeps the minor number

- **WHEN** `new Range("~1.2.3").range`, `new Range("~1.2").range`, `new Range("~1").range`, `new Range("~>3.2.1").range`, `new Range("~1.2.3-beta.2").range`, `new Range("~ 1.0").range` and `new Range("~1.2", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.3 <1.3.0-0"`, `">=1.2.0 <1.3.0-0"`, `">=1.0.0 <2.0.0-0"`, `">=3.2.1 <3.3.0-0"`, `">=1.2.3-beta.2 <1.3.0-0"`, `">=1.0.0 <1.1.0-0"` and `">=1.2.0-0 <1.3.0-0"`

### Requirement: A caret range allows changes that keep the first number that is not zero

A comparator of `^` followed by a partial version is rewritten: `^M.m.p` is `>=M.m.p <M+1.0.0-0` when `M` is not `0`, `>=0.m.p <0.m+1.0-0` when `M` is `0` and `m` is not, and `>=0.0.p <0.0.p+1-0` when both are `0`, with the prerelease of the version kept in the lower bound; a missing or x patch part gives `>=M.m.0 <M+1.0.0-0`, or `>=0.m.0 <0.m+1.0-0` when `M` is `0`; a missing or x minor part gives `>=M.0.0 <M+1.0.0-0`; and a first part that is an x is any version. With `includePrerelease`, `-0` is added to the lower bound when the minor or the patch part is missing or an x.

#### Scenario: A caret range keeps the first number that is not zero

- **WHEN** `new Range("^1.2.3").range`, `new Range("^0.2.3").range`, `new Range("^0.0.3").range`, `new Range("^1.2.3-beta.2").range`, `new Range("^0.0.3-beta").range`, `new Range("^1.2").range`, `new Range("^0.0").range`, `new Range("^0.x").range` and `new Range("^1.2", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.3 <2.0.0-0"`, `">=0.2.3 <0.3.0-0"`, `">=0.0.3 <0.0.4-0"`, `">=1.2.3-beta.2 <2.0.0-0"`, `">=0.0.3-beta <0.0.4-0"`, `">=1.2.0 <2.0.0-0"`, `"<0.1.0-0"`, `"<1.0.0-0"` and `">=1.2.0-0 <2.0.0-0"`

### Requirement: An x-range is read as bounds

A partial version is one to three parts joined by `.`, each `0`, digits that do not start with `0`, or the x `x`, `X` or `*`, preceded by any number of `v`, `=` and whitespace characters; with three parts, a prerelease and build metadata may follow as in a version in strict mode; in loose mode the parts and the prerelease are as in a loose version. A comparator of an optional operator and a partial version with a missing or x part is rewritten, `=` counting as no operator. With an x first part it is `<0.0.0-0`, which no version satisfies, for `<` and `>`, and any version otherwise. With no operator, `M` and `M.x` are `>=M.0.0 <M+1.0.0-0`, and `M.m` and `M.m.x` are `>=M.m.0 <M.m+1.0-0`. With an operator, the missing parts become `0`; then `>` raises the last given part by one and becomes `>=`, `<=` raises it and becomes `<`, and `>=` and `<` stay; a `<` gets `-0`. A partial version with an x part before a part that is not an x is left as it is. Then the first `*` of a comparator is removed together with the `<`, `>`, `<=`, `>=` or `=` right before it, so that `*` and `>=*` are any version. With `includePrerelease`, `-0` is added to each lower bound `>=` of these rewritings.

#### Scenario: Missing and x parts become bounds

- **WHEN** `new Range("1.2.x").range`, `new Range("1.x").range`, `new Range("2.*.*").range`, `new Range("=1.2").range`, `new Range("*").range`, `new Range("").range`, `new Range(">= vvvv1").range` and `new Range("1.2.x", { includePrerelease: true }).range` are evaluated in this order
- **THEN** they give `">=1.2.0 <1.3.0-0"`, `">=1.0.0 <2.0.0-0"`, `">=2.0.0 <3.0.0-0"`, `">=1.2.0 <1.3.0-0"`, `""`, `""`, `">=1.0.0"` and `">=1.2.0-0 <1.3.0-0"`

#### Scenario: An operator with a partial version keeps its meaning

- **WHEN** `new Range(">1.2").range`, `new Range(">1").range`, `new Range("<=1.2").range`, `new Range(">=1.2", { includePrerelease: true }).range`, `new Range("<1").range`, `new Range(">*").range`, `new Range(">=*").range` and `new Range("x.1")` are evaluated in this order
- **THEN** they give `">=1.3.0"`, `">=2.0.0"`, `"<1.3.0-0"`, `">=1.2.0-0"`, `"<1.0.0-0"`, `"<0.0.0-0"`, `""` and a thrown `TypeError` with the message `"Invalid comparator: x.1"`

