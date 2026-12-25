import { Range } from "semver/classes/range";
import type { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";
import { parse } from "semver/functions/parse";
import { satisfies } from "semver/functions/satisfies";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const excludeAffected = (
  versions: (SemVer | string)[],
  range: Range | string,
  affected: Range | string,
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
    .map((part) => {
      const admitted = affectedVersions.filter((version) => satisfies(version, part, options));
      const exclusions = [...new Set(admitted.map(({ version }) => `!=${version}`))];
      return exclusions.length ? withExclusions(part, exclusions) : part;
    })
    .join("||");
};

const withExclusions = (part: string, exclusions: string[]) => {
  const comparators = part.trimEnd();
  const trailingWhitespace = part.slice(comparators.length);
  return (comparators ? [comparators, ...exclusions] : exclusions).join(" ") + trailingWhitespace;
};
