import { isX } from "semver/internal/is-x";
import type { Options } from "semver/internal/parse-options";
import { safeRe as re, t } from "semver/internal/re";

const replaceTilde = (comp: string, options: Options) => {
  const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
  const z = options.includePrerelease ? "-0" : "";
  return comp.replace(r, (_: string, M: string, m: string, p: string, pr: string) => {
    let ret;

    if (isX(M)) {
      ret = "";
    } else if (isX(m)) {
      ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
    } else if (isX(p)) {
      ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
    } else if (pr) {
      ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
    } else {
      ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
    }

    return ret;
  });
};

export const replaceTildes = (comp: string, options: Options) => {
  return comp
    .trim()
    .split(/\s+/)
    .map((c) => replaceTilde(c, options))
    .join(" ");
};
