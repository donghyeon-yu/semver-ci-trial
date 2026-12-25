import type { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const numberInChannel = (version: SemVer, name: string) => {
  const number = version.prerelease[name.split(".").length];
  return number === undefined ? null : BigInt(number);
};

export const nextInChannel = (
  versions: (SemVer | string)[],
  version: SemVer | string,
  options?: OptionsOrLoose
) => {
  const first = parse(version, options);
  const name = channel(version, options);
  if (first === null || name === null) {
    return null;
  }

  let next = numberInChannel(first, name) ?? 0n;
  for (const published of versions) {
    const taken = parse(published, options);
    if (taken === null || taken.compareMain(first) !== 0 || channel(taken, options) !== name) {
      continue;
    }
    const number = numberInChannel(taken, name);
    if (number !== null && number >= next) {
      next = number + 1n;
    }
  }

  return `${first.major}.${first.minor}.${first.patch}-${name}.${next}`;
};
