# Design

`codedTypeError(code, message)` of `semver/internal/coded-type-error` makes a `TypeError` with the message and the property `code`. The type `ErrorCode` of the same file names the five codes, so a code that is not one of them does not pass a type check.

- `SemVer`, `Comparator`, `Range`, `cmp` and `outside` throw what it makes, each at the place where it threw a `TypeError` before. The functions that read through the classes need no change: they let the error through as it is, and `parse` throws again the one that it caught.
- The error is a plain `TypeError` and not one of a class of its own, so its `name`, its constructor and its text stay as callers know them.
- A comparator or a range that holds a version with a number that is too large throws `ERR_INVALID_VERSION`: the error comes from `new SemVer`, and the version is what could not be read.
- An error that the language throws, as for a range that is not a text, is not made by `semver` and has no code.
