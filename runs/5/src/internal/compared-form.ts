import type { Identifier } from "semver/classes/semver";

export const comparedForm = (identifier: Identifier | undefined, ignoreCase: boolean) =>
  ignoreCase && typeof identifier === "string" ? identifier.toLowerCase() : identifier;
