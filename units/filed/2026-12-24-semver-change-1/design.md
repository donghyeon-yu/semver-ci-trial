# Design

`compareIdentifiers` turns two identifiers made of digits into `BigInt` values instead of numbers. A `BigInt` is exact at any length and does not count the zeros that the digits start with, so the function needs no other rule for them.

Two values of the type number are still compared first and without a conversion, which keeps the common case as it was.

`SemVer.comparePre` and `SemVer.compareBuild` already call `compareIdentifiers`, and `compare`, `eq`, `sort`, `compareBuild` and `maxSatisfying` rest on them, so no other file of the code changes.

Comparing the texts by length and then digit by digit gives the same results without `BigInt`, and was left out because it needs the zeros at the start removed by hand.
