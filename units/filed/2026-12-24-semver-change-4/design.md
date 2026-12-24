# Design

| File in `src/internal/` | Export | What it rewrites |
| --- | --- | --- |
| `replace-hyphen-range.ts` | `replaceHyphenRange` | a part that is a hyphen range |
| `replace-tildes.ts` | `replaceTildes` | the tilde ranges of a comparator |
| `replace-carets.ts` | `replaceCarets` | the caret ranges of a comparator |
| `replace-x-ranges.ts` | `replaceXRanges` | the x-ranges of a comparator, and then its first `*` |
| `is-x.ts` | `isX` | nothing: it says whether a part of a version is missing or an x, which the other four ask |

- Each rewriting takes a text and the options, and chooses its strict or loose regular expression itself, so that a patch to one kind of range stays in its file.
- The removal of the first `*` goes with the x-ranges, because their requirement holds it and it follows them directly.
- `Range` keeps the order of the rewritings, the removal of whitespace and of build metadata, and the removal of `>=0.0.0`, which applies to the result of every kind of range.
- The tests of the four requirements show the rewritings through `Range` and stay as they are.
