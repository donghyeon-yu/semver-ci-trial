import type { SemVer } from "semver/classes/semver";
import { eq } from "semver/functions/eq";
import { gt } from "semver/functions/gt";
import { gte } from "semver/functions/gte";
import { lt } from "semver/functions/lt";
import { lte } from "semver/functions/lte";
import { neq } from "semver/functions/neq";
import { codedTypeError } from "semver/internal/coded-type-error";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const cmp = (a: SemVer | string, op: string, b: SemVer | string, loose?: OptionsOrLoose) => {
  switch (op) {
    case "===":
      if (typeof a === "object") {
        a = a.version;
      }
      if (typeof b === "object") {
        b = b.version;
      }
      return a === b;

    case "!==":
      if (typeof a === "object") {
        a = a.version;
      }
      if (typeof b === "object") {
        b = b.version;
      }
      return a !== b;

    case "":
    case "=":
    case "==":
      return eq(a, b, loose);

    case "!=":
      return neq(a, b, loose);

    case ">":
      return gt(a, b, loose);

    case ">=":
      return gte(a, b, loose);

    case "<":
      return lt(a, b, loose);

    case "<=":
      return lte(a, b, loose);

    default:
      throw codedTypeError("ERR_INVALID_OPERATOR", `Invalid operator: ${op}`);
  }
};
