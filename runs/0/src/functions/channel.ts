import type { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const ONLY_DIGITS = /^\d+$/;

export const channel = (version: SemVer | string, options?: OptionsOrLoose) => {
  const identifiers = parse(version, options)?.prerelease ?? [];
  const firstNumber = identifiers.findIndex((identifier) => ONLY_DIGITS.test(String(identifier)));
  const named = firstNumber === -1 ? identifiers : identifiers.slice(0, firstNumber);
  return named.length ? named.join(".") : null;
};
