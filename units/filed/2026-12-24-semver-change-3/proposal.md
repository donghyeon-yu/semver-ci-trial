# Proposal

## Why

A caller that reads many versions and ranges, such as a CI step over the package manifests of a monorepo, has to tell a version that could not be read from a comparator or a range that could not be read, and each of them from a mistake in its own call. All of these are a `TypeError`, and only the text of the message, which holds the input and differs from one function to another, tells them apart.

## What Changes

- Each `TypeError` that `semver` throws on its own for a version, a comparator, a range, an operator or an argument of a wrong type has a property `code`, as the errors of Node have.
- The classes and the functions on versions and on ranges give the same code for the same fault, because the functions let the errors of the classes through.
- No message and no type of an error changes. The `Error`s of `inc` stay without a code.
