import { Range } from "semver/classes/range";
import type { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const admittedByPart = (part: string, versions: SemVer[], options?: OptionsOrLoose) => {
  try {
    const range = new Range(part, options);
    return versions.filter((version) => range.test(version));
  } catch {
    return [];
  }
};

const withExclusions = (part: string, versions: SemVer[]) => {
  const comparators = part.trimEnd();
  const exclusions = versions.map(({ version }) => `!=${version}`);
  return [comparators, ...exclusions].filter(Boolean).join(" ") + part.slice(comparators.length);
};

export const excludeAffected = (
  versions: (SemVer | string)[],
  range: Range | string,
  affected: Range | string,
  options?: OptionsOrLoose
) => {
  const { raw } = new Range(range, options);
  const affectedRange = new Range(affected, options);

  const affectedByText = new Map<string, SemVer>();
  for (const text of versions) {
    const version = parse(text, options);
    if (version && affectedRange.test(version)) {
      affectedByText.set(version.version, version);
    }
  }
  const affectedVersions = [...affectedByText.values()].sort((a, b) => compare(a, b, options));

  return raw
    .split("||")
    .map((part) => withExclusions(part, admittedByPart(part, affectedVersions, options)))
    .join("||");
};
