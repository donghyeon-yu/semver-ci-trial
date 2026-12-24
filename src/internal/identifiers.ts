const numeric = /^[0-9]+$/;

export const compareIdentifiers = (a: string | number, b: string | number) => {
  if (typeof a === "number" && typeof b === "number") {
    if (a === b) {
      return 0;
    }
    return a < b ? -1 : 1;
  }

  const anum = numeric.test(String(a));
  const bnum = numeric.test(String(b));

  if (anum && bnum) {
    const avalue = BigInt(a);
    const bvalue = BigInt(b);
    if (avalue === bvalue) {
      return 0;
    }
    return avalue < bvalue ? -1 : 1;
  }

  if (a === b) {
    return 0;
  }
  if (anum) {
    return -1;
  }
  if (bnum) {
    return 1;
  }
  return a < b ? -1 : 1;
};

export const rcompareIdentifiers = (a: string | number, b: string | number) => compareIdentifiers(b, a);
