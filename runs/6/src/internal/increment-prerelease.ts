import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { compareIdentifiers, foldCase } from "semver/internal/identifiers";

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const base = identifierBase ? Number(identifierBase) : 0;

  raiseLastNumber(version, base, identifierBase === false ? identifier : undefined);

  if (!identifier) {
    return;
  }

  const name = identifierAsWritten(version, identifier);
  if (!isNumberedPrereleaseOf(version.prerelease, name)) {
    version.prerelease = identifierBase === false ? [name] : [name, base];
  }
};

const raiseLastNumber = (version: SemVer, base: number, identifierWithoutBase?: string) => {
  const { prerelease, ignoreCase } = version;
  if (prerelease.length === 0) {
    version.prerelease = [base];
    return;
  }

  for (let i = prerelease.length - 1; i >= 0; i--) {
    const item = prerelease[i];
    if (typeof item === "number") {
      prerelease[i] = Math.max(item + 1, base);
      return;
    }
  }

  if (foldCase(identifierWithoutBase, ignoreCase) === foldCase(prerelease.join("."), ignoreCase)) {
    throw new Error("invalid increment argument: identifier already exists");
  }
  prerelease.push(base);
};

const identifierAsWritten = ({ prerelease, ignoreCase }: SemVer, identifier: string) => {
  const written = prerelease.slice(0, identifier.split(".").length).join(".");
  return foldCase(written, ignoreCase) === foldCase(identifier, ignoreCase) ? written : identifier;
};

const isNumberedPrereleaseOf = (prerelease: Identifier[], identifier: string) => {
  const identifiers = identifier.split(".");

  return (
    identifiers.length <= prerelease.length &&
    identifiers.every((id, i) => compareIdentifiers(prerelease[i], id) === 0) &&
    !Number.isNaN(Number(prerelease[identifiers.length]))
  );
};
