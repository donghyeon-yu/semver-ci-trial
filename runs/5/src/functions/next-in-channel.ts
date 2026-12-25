import type { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import { foldCase } from "semver/internal/identifiers";
import { parseOptions } from "semver/internal/parse-options";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const numberAfter = (name: string, version: SemVer) => {
  const identifier = version.prerelease[name.split(".").length];
  return identifier === undefined ? null : BigInt(identifier);
};

export const nextInChannel = (
  versions: (SemVer | string)[],
  version: SemVer | string,
  options?: OptionsOrLoose
) => {
  const wanted = parse(version, options);
  const name = channel(version, options);
  if (wanted === null || name === null) {
    return null;
  }

  const { ignoreCase } = parseOptions(options);
  const isInChannel = (taken: SemVer) => foldCase(channel(taken, options), ignoreCase) === foldCase(name, ignoreCase);
  let next = numberAfter(name, wanted) ?? 0n;
  for (const published of versions) {
    const taken = parse(published, options);
    if (taken === null || taken.compareMain(wanted) !== 0 || !isInChannel(taken)) {
      continue;
    }
    const number = numberAfter(name, taken);
    if (number !== null && number >= next) {
      next = number + 1n;
    }
  }
  return `${wanted.major}.${wanted.minor}.${wanted.patch}-${name}.${next}`;
};
