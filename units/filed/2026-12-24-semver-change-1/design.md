# Design

`compareIdentifiers` keeps its shape: two numbers compare by value, an identifier of digits comes before one with other characters, and two others compare as texts. Only the case of two identifiers of digits changes. Both are written as texts, the zeros that they start with are removed, the shorter one is lower, and two of the same length compare as texts, which for digits is the order of their values.

`SemVer` already keeps a prerelease identifier of `MAX_SAFE_INTEGER` or more, and each build identifier, as a text, so no digit is lost before the comparison and `SemVer` needs no change.

`BigInt` would give the same order. It was not taken because it converts each text to a number that is then thrown away, and it throws for a text above the largest size of a `BigInt`.
