import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { baseNumber } from "semver/internal/base-number";
import { compareIdentifiers, foldCase } from "semver/internal/identifiers";

const isPrereleaseIdentifier = (prerelease: Identifier[], identifier: string, ignoreCase: boolean) => {
  const identifiers = identifier.split(".");
  if (identifiers.length > prerelease.length) {
    return false;
  }

  for (let i = 0; i < identifiers.length; i++) {
    if (compareIdentifiers(foldCase(prerelease[i], ignoreCase), foldCase(identifiers[i], ignoreCase)) !== 0) {
      return false;
    }
  }

  return true;
};

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const base = baseNumber(identifierBase);

  if (version.prerelease.length === 0) {
    version.prerelease = [base];
  } else {
    let i = version.prerelease.length;
    while (--i >= 0) {
      const item = version.prerelease[i];
      if (typeof item === "number") {
        version.prerelease[i] = Math.max(item + 1, base);
        i = -2;
      }
    }
    if (i === -1) {
      const written = foldCase(version.prerelease.join("."), version.ignoreCase);
      if (foldCase(identifier, version.ignoreCase) === written && identifierBase === false) {
        throw new Error("invalid increment argument: identifier already exists");
      }
      version.prerelease.push(base);
    }
  }
  if (identifier) {
    const length = identifier.split(".").length;
    const found = isPrereleaseIdentifier(version.prerelease, identifier, version.ignoreCase);
    const written = found && version.ignoreCase ? version.prerelease.slice(0, length).join(".") : identifier;
    let prerelease = [written, base];
    if (identifierBase === false) {
      prerelease = [written];
    }
    if (found) {
      const prereleaseBase = version.prerelease[length];
      if (Number.isNaN(Number(prereleaseBase))) {
        version.prerelease = prerelease;
      }
    } else {
      version.prerelease = prerelease;
    }
  }
};
