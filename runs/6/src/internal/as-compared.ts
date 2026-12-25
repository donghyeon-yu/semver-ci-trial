import type { Identifier } from "semver/classes/semver";

export const asCompared = <Id extends Identifier>(id: Id, ignoreCase: boolean) =>
  ignoreCase && typeof id === "string" ? id.toLowerCase() : id;
