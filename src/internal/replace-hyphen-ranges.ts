import { isX } from "semver/internal/is-x";
import type { Options } from "semver/internal/parse-options";
import { safeRe as re, t } from "semver/internal/re";

const hyphenReplace =
  (incPr: boolean | undefined) =>
  (
    $0: string,
    from: string,
    fM: string,
    fm: string,
    fp: string,
    fpr: string,
    fb: string,
    to: string,
    tM: string,
    tm: string,
    tp: string,
    tpr: string
  ) => {
    if (isX(fM)) {
      from = "";
    } else if (isX(fm)) {
      from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
    } else if (isX(fp)) {
      from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
    } else if (fpr) {
      from = `>=${from}`;
    } else {
      from = `>=${from}${incPr ? "-0" : ""}`;
    }

    if (isX(tM)) {
      to = "";
    } else if (isX(tm)) {
      to = `<${+tM + 1}.0.0-0`;
    } else if (isX(tp)) {
      to = `<${tM}.${+tm + 1}.0-0`;
    } else if (tpr) {
      to = `<=${tM}.${tm}.${tp}-${tpr}`;
    } else if (incPr) {
      to = `<${tM}.${tm}.${+tp + 1}-0`;
    } else {
      to = `<=${to}`;
    }

    return `${from} ${to}`.trim();
  };

export const replaceHyphenRanges = (range: string, options: Options) => {
  const r = options.loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
  return range.replace(r, hyphenReplace(options.includePrerelease));
};
