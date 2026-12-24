import { isX } from "semver/internal/is-x";
import type { Options } from "semver/internal/parse-options";
import { safeRe as re, t } from "semver/internal/re";

const invalidXRangeOrder = (M: string, m: string, p: string) => (isX(M) && !isX(m)) || (isX(m) && p && !isX(p));

const replaceXRange = (comp: string, options: Options) => {
  comp = comp.trim();
  const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
  return comp.replace(r, (ret: string, gtlt: string, M: string, m: string, p: string, pr: string) => {
    if (invalidXRangeOrder(M, m, p)) {
      return comp;
    }

    const xM = isX(M);
    const xm = xM || isX(m);
    const xp = xm || isX(p);
    const anyX = xp;

    if (gtlt === "=" && anyX) {
      gtlt = "";
    }

    pr = options.includePrerelease ? "-0" : "";

    if (xM) {
      if (gtlt === ">" || gtlt === "<") {
        ret = "<0.0.0-0";
      } else {
        ret = "*";
      }
    } else if (gtlt && anyX) {
      if (xm) {
        m = "0";
      }
      p = "0";

      if (gtlt === ">") {
        gtlt = ">=";
        if (xm) {
          M = String(+M + 1);
          m = "0";
          p = "0";
        } else {
          m = String(+m + 1);
          p = "0";
        }
      } else if (gtlt === "<=") {
        gtlt = "<";
        if (xm) {
          M = String(+M + 1);
        } else {
          m = String(+m + 1);
        }
      }

      if (gtlt === "<") {
        pr = "-0";
      }

      ret = `${gtlt + M}.${m}.${p}${pr}`;
    } else if (xm) {
      ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
    } else if (xp) {
      ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
    }

    return ret;
  });
};

const replaceStars = (comp: string) => {
  return comp.trim().replace(re[t.STAR], "");
};

export const replaceXRanges = (comp: string, options: Options) => {
  const replaced = comp
    .split(/\s+/)
    .map((c) => replaceXRange(c, options))
    .join(" ");
  return replaceStars(replaced);
};
