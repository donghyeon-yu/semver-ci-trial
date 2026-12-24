import type { Range } from "semver/classes/range";
import type { SemVer } from "semver/classes/semver";
import type { OptionsOrLoose } from "semver/internal/parse-options";
import { gtr } from "semver/ranges/gtr";
import { ltr } from "semver/ranges/ltr";

export const compareToRange = (version: SemVer | string, range: Range | string, options?: OptionsOrLoose) => {
  if (gtr(version, range, options)) {
    return 1;
  }
  if (ltr(version, range, options)) {
    return -1;
  }
  return 0;
};
