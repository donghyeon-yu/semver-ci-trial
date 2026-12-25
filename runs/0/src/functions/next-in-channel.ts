import type { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const numberInChannel = (version: SemVer, name: string) => {
  const identifier = version.prerelease[name.split(".").length];
  return identifier === undefined ? null : BigInt(identifier);
};

const isSameRelease = (a: SemVer, b: SemVer) => a.major === b.major && a.minor === b.minor && a.patch === b.patch;

export const nextInChannel = (versions: (SemVer | string)[], version: SemVer | string, options?: OptionsOrLoose) => {
  const parsed = parse(version, options);
  const name = parsed && channel(parsed, options);
  if (!parsed || !name) {
    return null;
  }

  let next = numberInChannel(parsed, name) ?? 0n;
  for (const candidate of versions) {
    const published = parse(candidate, options);
    if (!published || !isSameRelease(published, parsed) || channel(published, options) !== name) {
      continue;
    }
    const taken = numberInChannel(published, name);
    if (taken !== null && taken >= next) {
      next = taken + 1n;
    }
  }

  return `${parsed.major}.${parsed.minor}.${parsed.patch}-${name}.${next}`;
};
