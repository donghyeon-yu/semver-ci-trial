import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { compareIdentifiers } from "semver/internal/identifiers";

const isPrereleaseIdentifier = (prerelease: Identifier[], identifier: string) => {
  const identifiers = identifier.split(".");
  if (identifiers.length > prerelease.length) {
    return false;
  }

  for (let i = 0; i < identifiers.length; i++) {
    if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) {
      return false;
    }
  }

  return true;
};

const hasNumberAfter = (prerelease: Identifier[], identifier: string) =>
  isPrereleaseIdentifier(prerelease, identifier) &&
  !Number.isNaN(Number(prerelease[identifier.split(".").length]));

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const base = Number(identifierBase || 0);
  const lastNumber = version.prerelease.findLastIndex((item) => typeof item === "number");

  if (version.prerelease.length === 0) {
    version.prerelease = [base];
  } else if (lastNumber !== -1) {
    version.prerelease[lastNumber] = Math.max(Number(version.prerelease[lastNumber]) + 1, base);
  } else {
    if (identifier === version.prerelease.join(".") && identifierBase === false) {
      throw new Error("invalid increment argument: identifier already exists");
    }
    version.prerelease.push(base);
  }

  if (identifier && !hasNumberAfter(version.prerelease, identifier)) {
    version.prerelease = identifierBase === false ? [identifier] : [identifier, base];
  }
};
