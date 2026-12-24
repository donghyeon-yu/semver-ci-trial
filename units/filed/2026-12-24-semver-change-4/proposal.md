# Proposal

## Why

The rewriting of tilde, caret, x- and hyphen ranges stands in `src/classes/range.ts` beside the class `Range`. A fork that patches how one kind of range is rewritten conflicts with every change to the class, though the two touch different things.

## What Changes

- The rewriting of each of the four kinds of range moves into a file of its own under `src/internal/`.
- No range changes its meaning. The delta holds the four requirements of the moved code as they stand.
