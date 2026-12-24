import { Comparator } from "semver/classes/comparator";
import { SemVer } from "semver/classes/semver";
import { codedTypeError } from "semver/internal/coded-type-error";
import { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } from "semver/internal/constants";
import { hyphenReplace } from "semver/internal/hyphen-replace";
import { LRUCache } from "semver/internal/lrucache";
import { parseOptions } from "semver/internal/parse-options";
import type { Options, OptionsOrLoose } from "semver/internal/parse-options";
import { caretTrimReplace, safeRe as re, src, t, tildeTrimReplace } from "semver/internal/re";
import { replaceCarets } from "semver/internal/replace-carets";
import { replaceStars } from "semver/internal/replace-stars";
import { replaceTildes } from "semver/internal/replace-tildes";
import { replaceXRanges } from "semver/internal/replace-x-ranges";
import { trimComparatorWhitespace } from "semver/internal/trim-comparator-whitespace";

const SPACE_CHARACTERS = /\s+/g;

export class Range {
  declare options: Options;
  declare loose: boolean;
  declare includePrerelease: boolean;
  declare raw: string;
  declare set: Comparator[][];
  declare formatted: string | undefined;

  constructor(range: Range | Comparator | string, options?: OptionsOrLoose) {
    const parsedOptions = parseOptions(options);

    if (range instanceof Range) {
      if (
        range.loose === !!parsedOptions.loose &&
        range.includePrerelease === !!parsedOptions.includePrerelease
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
    this.includePrerelease = !!parsedOptions.includePrerelease;

    this.raw = range.trim().replace(SPACE_CHARACTERS, " ");

    this.set = this.raw
      .split("||")
      .map((r) => this.parseRange(r.trim()))
      .filter((c) => c.length);

    if (!this.set.length) {
      throw codedTypeError("ERR_INVALID_RANGE", `Invalid SemVer Range: ${this.raw}`);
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

  parseRange(range: string) {
    range = range.replace(BUILDSTRIPRE, "");

    const memoOpts =
      (this.options.includePrerelease ? FLAG_INCLUDE_PRERELEASE : 0) | (this.options.loose ? FLAG_LOOSE : 0);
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
      throw codedTypeError("ERR_INVALID_ARG_TYPE", "a Range is required");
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

const isNullSet = (c: Comparator) => c.value === "<0.0.0-0";

const isAny = (c: Comparator) => c.value === "";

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
  comp = comp.replace(re[t.BUILD], "");
  comp = replaceCarets(comp, options);
  comp = replaceTildes(comp, options);
  comp = replaceXRanges(comp, options);
  comp = replaceStars(comp);
  return comp;
};

const replaceGTE0 = (comp: string, options: Options) => {
  return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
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
