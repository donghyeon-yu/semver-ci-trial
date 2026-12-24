# Design

- `outside` asked `satisfies` first, which refuses a prerelease that no comparator of the set names, and then went on to the bounds as if the version were not between them. It now asks whether each comparator of some set tests the version true, which holds for each version that satisfies the range too. The rest of `outside` stays.
- `satisfies` and `Range.test` stay as they are: a prerelease that a range does not admit still does not satisfy it.
- `compareToRange` is made of `gtr` and `ltr`, so that the three cannot disagree. It lives in `src/ranges/compare-to-range.ts`.
