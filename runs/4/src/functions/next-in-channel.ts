import type { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const numberAfter = (channelName: string, version: SemVer) => {
  const identifier = version.prerelease[channelName.split(".").length];
  return identifier === undefined ? undefined : BigInt(identifier);
};

export const nextInChannel = (
  versions: readonly (SemVer | string)[],
  version: SemVer | string,
  options?: OptionsOrLoose
) => {
  const from = parse(version, options);
  const channelName = channel(version, options);
  if (from === null || channelName === null) {
    return null;
  }

  let next = numberAfter(channelName, from) ?? 0n;
  for (const candidate of versions) {
    const taken = parse(candidate, options);
    if (taken === null || taken.compareMain(from) !== 0 || channel(taken, options) !== channelName) {
      continue;
    }
    const number = numberAfter(channelName, taken);
    if (number !== undefined && number >= next) {
      next = number + 1n;
    }
  }
  return `${from.major}.${from.minor}.${from.patch}-${channelName}.${next}`;
};
