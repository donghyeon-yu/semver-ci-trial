import type { SemVer } from "semver/classes/semver";
import { inc } from "semver/functions/inc";
import { RELEASE_TYPES } from "semver/internal/constants";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const nextVersions = (
  version: SemVer | string,
  options?: OptionsOrLoose | string,
  identifier?: string
): Record<string, string | null> =>
  Object.fromEntries(RELEASE_TYPES.map((type) => [type, inc(version, type, options, identifier)]));
