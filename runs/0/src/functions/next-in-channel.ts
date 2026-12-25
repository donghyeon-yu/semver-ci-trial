import type { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const numberAfter = (channelName: string, version: SemVer) => {
  const number = version.prerelease[channelName.split(".").length];
  return number === undefined ? undefined : BigInt(number);
};

export const nextInChannel = (
  versions: readonly (SemVer | string)[],
  version: SemVer | string,
  options?: OptionsOrLoose
) => {
  const parsed = parse(version, options);
  const name = channel(version, options);
  if (parsed === null || name === null) {
    return null;
  }

  let next = numberAfter(name, parsed) ?? 0n;
  for (const candidate of versions) {
    const taken = parse(candidate, options);
    if (taken === null || taken.compareMain(parsed) !== 0 || channel(taken, options) !== name) {
      continue;
    }
    const number = numberAfter(name, taken);
    if (number !== undefined && number >= next) {
      next = number + 1n;
    }
  }
  return `${parsed.major}.${parsed.minor}.${parsed.patch}-${name}.${next}`;
};
