import type { SemVer } from "semver/classes/semver";
import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

const digitsOnly = /^[0-9]+$/;

export const channel = (version: SemVer | string, options?: OptionsOrLoose) => {
  const parsed = parse(version, options);
  if (!parsed) {
    return null;
  }
  const firstNumber = parsed.prerelease.findIndex((identifier) => digitsOnly.test(String(identifier)));
  const names = firstNumber === -1 ? parsed.prerelease : parsed.prerelease.slice(0, firstNumber);
  return names.length ? names.join(".") : null;
};
