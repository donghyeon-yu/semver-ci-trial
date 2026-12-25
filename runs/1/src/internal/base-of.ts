import type { IdentifierBase } from "semver/classes/semver";
import { MAX_SAFE_INTEGER } from "semver/internal/constants";

const digits = /^[0-9]+$/;

export const baseOf = (identifierBase?: IdentifierBase) => {
  if (identifierBase === undefined || identifierBase === false) {
    return 0;
  }

  const text = String(identifierBase);
  const base = Number(text);
  if (!digits.test(text) || base >= MAX_SAFE_INTEGER) {
    throw new Error(`invalid identifier base: ${identifierBase}`);
  }
  return base;
};
