# Design

- `codedTypeError(code, message)` of `semver/internal/coded-type-error` makes a `TypeError` with the property `code`. `SemVer`, `Comparator`, `Range`, `cmp` and `outside` throw what it returns, at the places where they threw a `TypeError` before.
- The error is a plain `TypeError` and not of a class of its own, so that code that reads its name, its message or its constructor finds what it found before.
- The type `ErrorCode` lists the codes, so a code that is not one of them is a type error.
- The functions on versions and on ranges need no change: they let the errors of the classes through as they are.
- The tests are in `test/error-codes.test.ts`, one for each scenario.
