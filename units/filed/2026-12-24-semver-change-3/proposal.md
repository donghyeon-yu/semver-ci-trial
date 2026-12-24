# Proposal

## Why

A program that reads many versions and ranges has to tell a version that could not be read from a comparator or a range that could not be read, and each of them from a mistake in its own call. Each of these errors is a `TypeError`, and only the text of its message tells them apart. The message holds the input and differs from one function to another.

## What Changes

- Each `TypeError` that the package throws for what it cannot read, for an operator that it does not know and for an argument of a wrong type has a property `code`: `ERR_INVALID_VERSION`, `ERR_INVALID_COMPARATOR`, `ERR_INVALID_RANGE`, `ERR_INVALID_OPERATOR` or `ERR_INVALID_ARG_TYPE`.
- The functions that let such an error through throw it with its code.
- The messages and the class of the errors stay as they are, and the errors of `inc` have no code.
