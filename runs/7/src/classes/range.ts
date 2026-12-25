import { Comparator } from "semver/classes/comparator";
import { SemVer } from "semver/classes/semver";
import { compare } from "semver/functions/compare";
import { FLAG_IGNORE_CASE, FLAG_INCLUDE_BUILD, FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } from "semver/internal/constants";
import { LRUCache } from "semver/internal/lrucache";
import { parseOptions } from "semver/internal/parse-options";
import type { Options, OptionsOrLoose } from "semver/internal/parse-options";
import { caretTrimReplace, commaReplace, safeRe as re, src, t, tildeTrimReplace } from "semver/internal/re";
import { trimComparatorWhitespace } from "semver/internal/trim-comparator-whitespace";

const SPACE_CHARACTERS = /\s+/g;

export class Range {
  declare options: Options;
  declare loose: boolean;
  declare ignoreCase: boolean;
  declare includePrerelease: boolean;
  declare includeBuild: boolean;
  declare raw: string;
  declare set: Comparator[][];
  declare formatted: string | undefined;

  constructor(range: Range | Comparator | string, options?: OptionsOrLoose) {
    const parsedOptions = parseOptions(options);

    if (range instanceof Range) {
      if (
        range.loose === !!parsedOptions.loose &&
        range.ignoreCase === !!parsedOptions.ignoreCase &&
        range.includePrerelease === !!parsedOptions.includePrerelease &&
        range.includeBuild === !!parsedOptions.includeBuild
      ) {
        return range;
      } else {
        return new Range(range.raw, parsedOptions);
      }
    }

    if (range instanceof Comparator) {
      this.raw = range.value;
      this.set = [[range]];
      this.formatted = undefined;
      return this;
    }

    this.options = parsedOptions;
    this.loose = !!parsedOptions.loose;
    this.ignoreCase = !!parsedOptions.ignoreCase;
    this.includePrerelease = !!parsedOptions.includePrerelease;
    this.includeBuild = !!parsedOptions.includeBuild;

    this.raw = range.trim().replace(SPACE_CHARACTERS, " ");

    this.set = this.raw
      .split("||")
      .map((r) => r.replace(re[t.COMMA], commaReplace))
      .flatMap((r) => this.parsePart(r.trim()))
      .filter((c) => c.length);

    if (!this.set.length) {
      throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
    }

    if (this.set.length > 1) {
      const first = this.set[0];
      this.set = this.set.filter((c) => !isNullSet(c[0]));
      if (this.set.length === 0) {
        this.set = [first];
      } else if (this.set.length > 1) {
        for (const c of this.set) {
          if (c.length === 1 && isAny(c[0])) {
            this.set = [c];
            break;
          }
        }
      }
    }

    this.formatted = undefined;
  }

  get range() {
    if (this.formatted === undefined) {
      this.formatted = "";
      for (let i = 0; i < this.set.length; i++) {
        if (i > 0) {
          this.formatted += "||";
        }
        const comps = this.set[i];
        for (let k = 0; k < comps.length; k++) {
          if (k > 0) {
            this.formatted += " ";
          }
          this.formatted += comps[k].toString().trim();
        }
      }
    }
    return this.formatted;
  }

  format() {
    return this.range;
  }

  toString() {
    return this.range;
  }

  parsePart(part: string) {
    const exclusion = this.options.loose ? re[t.EXCLUSIONLOOSE] : re[t.EXCLUSION];
    const text = stripBuild(part, this.options);
    const exclusions = text.match(exclusion);
    if (!exclusions) {
      return [this.parseRange(part)];
    }

    const admitted = this.parseRange(text.replace(exclusion, "").trim());
    if (!admitted.length) {
      return [];
    }

    let sets = [admitted];
    for (const excluded of exclusions) {
      const version = excluded.replace(EXCLUSION_PREFIX, "");
      const sides = [this.parseRange(`<${version}`), this.parseRange(`>${version}`)];
      sets = sets
        .flatMap((set) => sides.map((side) => narrowSet([...set, ...side], this.options)))
        .filter((set) => set.length);
    }
    return sets.length ? sets : [this.parseRange("<0.0.0-0")];
  }

  parseRange(range: string) {
    range = stripBuild(range, this.options);

    const memoOpts =
      (this.options.includePrerelease ? FLAG_INCLUDE_PRERELEASE : 0) |
      (this.options.loose ? FLAG_LOOSE : 0) |
      (this.options.ignoreCase ? FLAG_IGNORE_CASE : 0) |
      (this.options.includeBuild ? FLAG_INCLUDE_BUILD : 0);
    const memoKey = memoOpts + ":" + range;
    const cached = cache.get(memoKey);
    if (cached) {
      return cached;
    }

    const loose = this.options.loose;
    const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
    range = range.replace(hr, hyphenReplace(this.options.includePrerelease));

    range = trimComparatorWhitespace(range);

    range = range.replace(re[t.TILDETRIM], tildeTrimReplace);

    range = range.replace(re[t.CARETTRIM], caretTrimReplace);

    let rangeList = range
      .split(" ")
      .map((comp) => parseComparator(comp, this.options))
      .join(" ")
      .split(/\s+/)
      .map((comp) => replaceGTE0(comp, this.options));

    if (loose) {
      rangeList = rangeList.filter((comp) => {
        return !!comp.match(re[t.COMPARATORLOOSE]);
      });
    }

    const rangeMap = new Map<string, Comparator>();
    const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
    for (const comp of comparators) {
      if (isNullSet(comp)) {
        return [comp];
      }
      rangeMap.set(comp.value, comp);
    }
    if (rangeMap.size > 1 && rangeMap.has("")) {
      rangeMap.delete("");
    }

    const result = [...rangeMap.values()];
    cache.set(memoKey, result);
    return result;
  }

  intersects(range: Range, options?: OptionsOrLoose) {
    if (!(range instanceof Range)) {
      throw new TypeError("a Range is required");
    }

    return this.set.some((thisComparators) => {
      return (
        isSatisfiable(thisComparators, options) &&
        range.set.some((rangeComparators) => {
          return (
            isSatisfiable(rangeComparators, options) &&
            thisComparators.every((thisComparator) => {
              return rangeComparators.every((rangeComparator) => {
                return thisComparator.intersects(rangeComparator, options);
              });
            })
          );
        })
      );
    });
  }

  test(version: SemVer | string) {
    if (!version) {
      return false;
    }

    if (typeof version === "string") {
      try {
        version = new SemVer(version, this.options);
      } catch {
        return false;
      }
    }

    for (let i = 0; i < this.set.length; i++) {
      if (testSet(this.set[i], version, this.options)) {
        return true;
      }
    }
    return false;
  }
}

const cache = new LRUCache<string, Comparator[]>();

const BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");

const EXCLUSION_PREFIX = /^\s?!=[v=\s]*/;

const NAMES_ONE_VERSION = /^[!<>=~^v]*\d+\.\d+\.\d[^*]*$/;

const stripBuild = (range: string, options: Options) =>
  range
    .split(" ")
    .map((text) => (options.includeBuild && NAMES_ONE_VERSION.test(text) ? text : text.replace(BUILDSTRIPRE, "")))
    .join(" ");

const isNullSet = (c: Comparator) => c.value === "<0.0.0-0";

const isAny = (c: Comparator) => c.value === "";

const isTighterBound = (bound: Comparator, other: Comparator, options: Options) => {
  const order = compare(bound.semver, other.semver, options);
  if (order === 0) {
    return !bound.operator.includes("=");
  }
  return bound.operator.startsWith(">") ? order > 0 : order < 0;
};

const tightestBound = (comparators: Comparator[], direction: "<" | ">", options: Options) => {
  let tightest: Comparator | undefined;
  for (const comparator of comparators) {
    if (comparator.operator.startsWith(direction) && (!tightest || isTighterBound(comparator, tightest, options))) {
      tightest = comparator;
    }
  }
  return tightest;
};

const narrowSet = (comparators: Comparator[], options: Options) => {
  const limits = comparators.filter((c) => !isAny(c));
  if (!limits.length) {
    return comparators;
  }

  const exact = limits.find((c) => c.operator === "");
  if (exact) {
    return limits.every((c) => c.test(exact.semver)) ? [exact] : [];
  }

  const lower = tightestBound(limits, ">", options);
  const upper = tightestBound(limits, "<", options);
  if (!lower || !upper) {
    return [lower ?? upper];
  }
  const order = compare(lower.semver, upper.semver, options);
  const isMet = order < 0 || (order === 0 && lower.operator === ">=" && upper.operator === "<=");
  return isMet ? [lower, upper] : [];
};

const isSatisfiable = (comparators: Comparator[], options?: OptionsOrLoose) => {
  let result = true;
  const remainingComparators = comparators.slice();
  let testComparator = remainingComparators.pop();

  while (result && remainingComparators.length) {
    result = remainingComparators.every((otherComparator) => {
      return testComparator.intersects(otherComparator, options);
    });

    testComparator = remainingComparators.pop();
  }

  return result;
};

const parseComparator = (comp: string, options: Options) => {
  if (!options.includeBuild) {
    comp = comp.replace(re[t.BUILD], "");
  }
  comp = replacePrereleaseWildcard(comp, options);
  comp = replaceCarets(comp, options);
  comp = replaceTildes(comp, options);
  comp = replaceXRanges(comp, options);
  comp = replaceStars(comp);
  return comp;
};

const raiseIdentifier = (identifier: string) =>
  /^\d+$/.test(identifier) ? String(BigInt(identifier) + 1n) : `${identifier}-`;

const firstVersionPastWildcard = (numbers: string, beginning: string) => {
  if (beginning === "") {
    return numbers;
  }
  const identifiers = beginning.split(".").slice(0, -1);
  const last = identifiers.length - 1;
  return `${numbers}-${identifiers.with(last, raiseIdentifier(identifiers[last])).join(".")}`;
};

const replacePrereleaseWildcard = (comp: string, options: Options) => {
  const r = options.loose ? re[t.PRERELEASEWILDCARDLOOSE] : re[t.PRERELEASEWILDCARD];
  return comp.replace(
    r,
    (_: string, operator: string, numbers: string, _M: string, _m: string, _p: string, beginning: string) => {
      const lowest = `${numbers}-${beginning}0`;
      const past = firstVersionPastWildcard(numbers, beginning);

      if (operator === "" || operator === "=") {
        return `>=${lowest} <${past}`;
      }
      if (operator === ">") {
        return `>=${past}`;
      }
      if (operator === "<=") {
        return `<${past}`;
      }
      return `${operator}${lowest}`;
    }
  );
};

const isX = (id: string | undefined) => !id || id.toLowerCase() === "x" || id === "*";

const invalidXRangeOrder = (M: string, m: string, p: string) => (isX(M) && !isX(m)) || (isX(m) && p && !isX(p));

const replaceTildes = (comp: string, options: Options) => {
  return comp
    .trim()
    .split(/\s+/)
    .map((c) => replaceTilde(c, options))
    .join(" ");
};

const replaceTilde = (comp: string, options: Options) => {
  const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
  const z = options.includePrerelease ? "-0" : "";
  return comp.replace(r, (_: string, M: string, m: string, p: string, pr: string, b: string | undefined) => {
    const build = b ? `+${b}` : "";
    let ret;

    if (isX(M)) {
      ret = "";
    } else if (isX(m)) {
      ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
    } else if (isX(p)) {
      ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
    } else if (pr) {
      ret = `>=${M}.${m}.${p}-${pr}${build} <${M}.${+m + 1}.0-0`;
    } else {
      ret = `>=${M}.${m}.${p}${build} <${M}.${+m + 1}.0-0`;
    }

    return ret;
  });
};

const replaceCarets = (comp: string, options: Options) => {
  return comp
    .trim()
    .split(/\s+/)
    .map((c) => replaceCaret(c, options))
    .join(" ");
};

const replaceCaret = (comp: string, options: Options) => {
  const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
  const z = options.includePrerelease ? "-0" : "";
  return comp.replace(r, (_: string, M: string, m: string, p: string, pr: string, b: string | undefined) => {
    const build = b ? `+${b}` : "";
    let ret;

    if (isX(M)) {
      ret = "";
    } else if (isX(m)) {
      ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
    } else if (isX(p)) {
      if (M === "0") {
        ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
      } else {
        ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
      }
    } else if (pr) {
      if (M === "0") {
        if (m === "0") {
          ret = `>=${M}.${m}.${p}-${pr}${build} <${M}.${m}.${+p + 1}-0`;
        } else {
          ret = `>=${M}.${m}.${p}-${pr}${build} <${M}.${+m + 1}.0-0`;
        }
      } else {
        ret = `>=${M}.${m}.${p}-${pr}${build} <${+M + 1}.0.0-0`;
      }
    } else {
      if (M === "0") {
        if (m === "0") {
          ret = `>=${M}.${m}.${p}${build} <${M}.${m}.${+p + 1}-0`;
        } else {
          ret = `>=${M}.${m}.${p}${build} <${M}.${+m + 1}.0-0`;
        }
      } else {
        ret = `>=${M}.${m}.${p}${build} <${+M + 1}.0.0-0`;
      }
    }

    return ret;
  });
};

const replaceXRanges = (comp: string, options: Options) => {
  return comp
    .split(/\s+/)
    .map((c) => replaceXRange(c, options))
    .join(" ");
};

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

const replaceGTE0 = (comp: string, options: Options) => {
  return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
};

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
    tpr: string,
    tb: string
  ) => {
    if (isX(fM)) {
      from = "";
    } else if (isX(fm)) {
      from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
    } else if (isX(fp)) {
      from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
    } else if (fpr || fb) {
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
      to = `<=${tM}.${tm}.${tp}-${tpr}${tb ? `+${tb}` : ""}`;
    } else if (incPr && !tb) {
      to = `<${tM}.${tm}.${+tp + 1}-0`;
    } else {
      to = `<=${to}`;
    }

    return `${from} ${to}`.trim();
  };

const testSet = (set: Comparator[], version: SemVer, options: Options) => {
  for (let i = 0; i < set.length; i++) {
    if (!set[i].test(version)) {
      return false;
    }
  }

  if (version.prerelease.length && !options.includePrerelease) {
    for (let i = 0; i < set.length; i++) {
      const allowed = set[i].semver;
      if (allowed === Comparator.ANY) {
        continue;
      }

      if (allowed.prerelease.length > 0) {
        if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) {
          return true;
        }
      }
    }

    return false;
  }

  return true;
};
