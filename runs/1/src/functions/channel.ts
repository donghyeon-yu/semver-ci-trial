import type { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const channel = (version: SemVer | string, options?: OptionsOrLoose) => {
  const identifiers = parse(version, options)?.prerelease ?? [];
  const firstNumber = identifiers.findIndex((identifier) => /^[0-9]+$/.test(String(identifier)));
  const name = firstNumber === -1 ? identifiers : identifiers.slice(0, firstNumber);
  return name.length ? name.join(".") : null;
};
