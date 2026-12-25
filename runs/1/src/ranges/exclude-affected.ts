import type { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import type { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const admittedBy = (part: string, versions: SemVer[], options?: OptionsOrLoose) => {
  try {
    const range = new Range(part, options);
    return versions.filter((version) => range.test(version));
  } catch {
    return [];
  }
};

const withExclusions = (part: string, versions: SemVer[], options?: OptionsOrLoose) => {
  const comparators = part.trimEnd();
  const exclusions = new Set(admittedBy(part, versions, options).map(({ version }) => ` !=${version}`));
  const written = comparators + [...exclusions].join("");
  return (comparators === "" ? written.trimStart() : written) + part.slice(comparators.length);
};

export const excludeAffected = (
  versions: (SemVer | string)[],
  range: Range | Comparator | string,
  affected: Range | Comparator | string,
  options?: OptionsOrLoose
) => {
  const { raw } = new Range(range, options);
  const affectedRange = new Range(affected, options);
  const affectedVersions = versions
    .map((version) => parse(version, options))
    .filter((version) => version !== null && affectedRange.test(version))
    .sort((a, b) => compare(a, b, options));
  return raw
    .split("||")
    .map((part) => withExclusions(part, affectedVersions, options))
    .join("||");
};
