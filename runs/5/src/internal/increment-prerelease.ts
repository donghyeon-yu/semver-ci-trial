import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { compareIdentifiers } from "semver/internal/identifiers";

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const base = Number(identifierBase) ? 1 : 0;

  raiseLastNumber(version, base, identifierBase === false ? identifier : undefined);

  if (identifier && !isNumberedPrereleaseOf(version.prerelease, identifier)) {
    version.prerelease = identifierBase === false ? [identifier] : [identifier, base];
  }
};

const raiseLastNumber = (version: SemVer, base: number, identifierWithoutBase?: string) => {
  const { prerelease } = version;
  if (prerelease.length === 0) {
    version.prerelease = [base];
    return;
  }

  for (let i = prerelease.length - 1; i >= 0; i--) {
    const item = prerelease[i];
    if (typeof item === "number") {
      prerelease[i] = item + 1;
      return;
    }
  }

  if (identifierWithoutBase === prerelease.join(".")) {
    throw new Error("invalid increment argument: identifier already exists");
  }
  prerelease.push(base);
};

const isNumberedPrereleaseOf = (prerelease: Identifier[], identifier: string) => {
  const identifiers = identifier.split(".");

  return (
    identifiers.length <= prerelease.length &&
    identifiers.every((id, i) => compareIdentifiers(prerelease[i], id) === 0) &&
    !Number.isNaN(Number(prerelease[identifiers.length]))
  );
};
