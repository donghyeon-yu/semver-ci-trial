import { safeRe as re, t } from "semver/internal/re";

export const replaceStars = (comp: string) => {
  return comp.trim().replace(re[t.STAR], "");
};
