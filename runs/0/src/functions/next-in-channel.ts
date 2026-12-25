import { SemVer } from "semver/classes/semver";
import { channel } from "semver/functions/channel";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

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

  const taken = versions
    .map((published) => parse(published, options))
    .filter((published) => published !== null)
    .filter((published) => published.compareMain(parsed) === 0 && channel(published, options) === name)
    .map((published) => numberAfter(name, published))
    .filter((number) => number !== undefined);

  const next = taken.reduce(
    (free, number) => (number >= free ? number + 1n : free),
    numberAfter(name, parsed) ?? 0n
  );
  return `${parsed.major}.${parsed.minor}.${parsed.patch}-${name}.${next}`;
};

const numberAfter = (name: string, version: SemVer) => {
  const identifier = version.prerelease[name.split(".").length];
  return identifier === undefined ? undefined : BigInt(identifier);
};
