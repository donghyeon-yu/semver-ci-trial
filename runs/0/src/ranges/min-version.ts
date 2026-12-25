import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { gt } from "semver/functions/gt";
import { parseOptions } from "semver/internal/parse-options";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const minVersion = (range: Range | string, loose?: OptionsOrLoose) => {
  range = new Range(range, loose);
  const caseOptions = parseOptions(loose).ignoreCase ? { ignoreCase: true } : undefined;

  let minver = new SemVer("0.0.0", caseOptions);
  if (range.test(minver)) {
    return minver;
  }

  minver = new SemVer("0.0.0-0", caseOptions);
  if (range.test(minver)) {
    return minver;
  }

  minver = null;
  for (let i = 0; i < range.set.length; ++i) {
    const comparators = range.set[i];

    let setMin = null;
    comparators.forEach((comparator) => {
      const compver = new SemVer(comparator.semver.version, caseOptions);
      switch (comparator.operator) {
        case ">":
          if (compver.prerelease.length === 0) {
            compver.patch++;
          } else {
            compver.prerelease.push(0);
          }
          compver.raw = compver.format();
        case "":
        case ">=":
          if (!setMin || gt(compver, setMin, caseOptions)) {
            setMin = compver;
          }
          break;
        case "<":
        case "<=":
          break;
        default:
          throw new Error(`Unexpected operation: ${comparator.operator}`);
      }
    });
    if (setMin && (!minver || gt(minver, setMin, caseOptions))) {
      minver = setMin;
    }
  }

  if (minver && range.test(minver)) {
    return minver;
  }

  return null;
};
