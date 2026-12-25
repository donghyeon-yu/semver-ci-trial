import { Range } from "semver/classes/range";
import type { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const affectedOf = (versions: (SemVer | string)[], affected: Range, options?: OptionsOrLoose) => {
  const byText = new Map<string, SemVer>();
  for (const version of versions) {
    const parsed = parse(version, options);
    if (parsed && affected.test(parsed) && !byText.has(parsed.version)) {
      byText.set(parsed.version, parsed);
    }
  }
  return [...byText.values()].toSorted((a, b) => compare(a, b, options));
};

const readPart = (part: string, options?: OptionsOrLoose) => {
  try {
    return new Range(part, options);
  } catch {
    return null;
  }
};

const excludeFromPart = (part: string, affected: SemVer[], options?: OptionsOrLoose) => {
  const range = readPart(part, options);
  const exclusions = affected.filter((version) => range?.test(version)).map((version) => `!=${version.version}`);
  if (!exclusions.length) {
    return part;
  }
  const text = part.trimEnd();
  const whitespaceAtTheEnd = part.slice(text.length);
  return [...(text ? [text] : []), ...exclusions].join(" ") + whitespaceAtTheEnd;
};

export const excludeAffected = (
  versions: (SemVer | string)[],
  range: Range | string,
  affected: Range | string,
  options?: OptionsOrLoose
) => {
  const { raw } = new Range(range, options);
  const affectedVersions = affectedOf(versions, new Range(affected, options), options);
  return raw
    .split("||")
    .map((part) => excludeFromPart(part, affectedVersions, options))
    .join("||");
};
