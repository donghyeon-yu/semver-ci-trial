import type { Identifier, IdentifierBase, SemVer } from "semver/classes/semver";
import { compareIdentifiers, foldCase } from "semver/internal/identifiers";

const isPrereleaseIdentifier = (prerelease: Identifier[], identifier: string, ignoreCase: boolean) => {
  const identifiers = foldCase(identifier, ignoreCase).split(".");
  if (identifiers.length > prerelease.length) {
    return false;
  }

  for (let i = 0; i < identifiers.length; i++) {
    if (compareIdentifiers(foldCase(prerelease[i], ignoreCase), identifiers[i]) !== 0) {
      return false;
    }
  }

  return true;
};

export const incrementPrerelease = (version: SemVer, identifier?: string, identifierBase?: IdentifierBase) => {
  const { ignoreCase } = version;
  const base = Number(identifierBase ?? 0);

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
      const existing = version.prerelease.join(".");
      if (foldCase(identifier, ignoreCase) === foldCase(existing, ignoreCase) && identifierBase === false) {
        throw new Error("invalid increment argument: identifier already exists");
      }
      version.prerelease.push(base);
    }
  }
  if (identifier) {
    let prerelease = [identifier, base];
    if (identifierBase === false) {
      prerelease = [identifier];
    }
    if (isPrereleaseIdentifier(version.prerelease, identifier, ignoreCase)) {
      const { length } = identifier.split(".");
      const prereleaseBase = version.prerelease[length];
      if (Number.isNaN(Number(prereleaseBase))) {
        if (ignoreCase) {
          prerelease[0] = version.prerelease.slice(0, length).join(".");
        }
        version.prerelease = prerelease;
      }
    } else {
      version.prerelease = prerelease;
    }
  }
};
