# Design

- `outside` asked `satisfies`, which refuses a prerelease that no comparator of the set names, and then judged the version by the outer bounds alone. It now asks whether each comparator of some set tests the version true, which is the test of the bounds without the rule on prereleases. `satisfies` and `Range` stay as they are, so what a range admits does not change.
- The bounds are those that the range is read into: `^1.0.0` ends at `<2.0.0-0`, so `2.0.0-beta` is above it, and `1.0.0-beta` is below it.
- `compareToRange` asks `gtr` and then `ltr`, so that the three cannot disagree.
- A version between two sets of a range is neither above nor below it and gives `0`, as does a version within a set.
