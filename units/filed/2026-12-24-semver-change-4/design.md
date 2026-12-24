# Design

- `replace-hyphen-ranges.ts`, `replace-carets.ts`, `replace-tildes.ts` and `replace-x-ranges.ts` in `src/internal/` each export one function that takes a text and the options and gives the rewritten text. Each file chooses its regular expression itself, so that a patch to one kind of range stays in its file.
- `is-x.ts` holds `isX`, which all four use.
- The removal of the first `*` of a comparator moves into `replaceXRanges`, because the requirement of the x-range holds it and it ran right after that function.
- `Range` keeps the order in which the rewritings run, and the removal of `>=0.0.0`, which belongs to no kind of range.
- The tests of the four requirements stay as they are: they read ranges through `Range`, and show that the meaning is kept.
