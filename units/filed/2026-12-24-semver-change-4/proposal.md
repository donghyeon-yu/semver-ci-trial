# Proposal

## Why

The rewriting of tilde, caret, x- and hyphen ranges lives in `src/classes/range.ts` beside the class `Range`. A fork that patches one of these rewritings conflicts with each change to the class, though the two touch different things. The rest of the package keeps one thing in a file.

## What Changes

- The rewriting of each kind of range moves into a file of its own in `src/internal/`.
- What a range means does not change: the four requirements of these rewritings stand as they are.
