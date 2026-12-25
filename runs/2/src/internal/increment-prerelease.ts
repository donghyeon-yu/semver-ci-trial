import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { asCompared } from "semver/internal/as-compared";
import { compareIdentifiers } from "semver/internal/identifiers";

const isPrereleaseIdentifier = (prerelease: Identifier[], identifier: string, ignoreCase: boolean) => {
  const identifiers = identifier.split(".");
  if (identifiers.length > prerelease.length) {
    return false;
  }

  for (let i = 0; i < identifiers.length; i++) {
    if (compareIdentifiers(asCompared(prerelease[i], ignoreCase), asCompared(identifiers[i], ignoreCase)) !== 0) {
      return false;
    }
  }

  return true;
};

const hasNumberAfter = (prerelease: Identifier[], identifier: string, ignoreCase: boolean) =>
  isPrereleaseIdentifier(prerelease, identifier, ignoreCase) &&
  !Number.isNaN(Number(prerelease[identifier.split(".").length]));

const inTheCaseOf = (prerelease: Identifier[], identifier: string, ignoreCase: boolean) =>
  ignoreCase && isPrereleaseIdentifier(prerelease, identifier, ignoreCase)
    ? prerelease.slice(0, identifier.split(".").length).join(".")
    : identifier;

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const base = Number(identifierBase || 0);
  const lastNumber = version.prerelease.findLastIndex((item) => typeof item === "number");

  if (version.prerelease.length === 0) {
    version.prerelease = [base];
  } else if (lastNumber !== -1) {
    version.prerelease[lastNumber] = Math.max(Number(version.prerelease[lastNumber]) + 1, base);
  } else {
    const written = version.prerelease.join(".");
    if (
      asCompared(identifier, version.ignoreCase) === asCompared(written, version.ignoreCase) &&
      identifierBase === false
    ) {
      throw new Error("invalid increment argument: identifier already exists");
    }
    version.prerelease.push(base);
  }

  if (identifier && !hasNumberAfter(version.prerelease, identifier, version.ignoreCase)) {
    const kept = inTheCaseOf(version.prerelease, identifier, version.ignoreCase);
    version.prerelease = identifierBase === false ? [kept] : [kept, base];
  }
};
