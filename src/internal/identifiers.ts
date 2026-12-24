const numeric = /^[0-9]+$/;

const order = <T extends string | number | bigint>(a: T, b: T) => {
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
};

export const compareIdentifiers = (a: string | number, b: string | number) => {
  if (typeof a === "number" && typeof b === "number") {
    return order(a, b);
  }

  const atext = String(a);
  const btext = String(b);
  const anum = numeric.test(atext);
  const bnum = numeric.test(btext);

  if (anum && bnum) {
    return order(BigInt(atext), BigInt(btext));
  }
  if (anum) {
    return -1;
  }
  if (bnum) {
    return 1;
  }
  return order(atext, btext);
};

export const rcompareIdentifiers = (a: string | number, b: string | number) => compareIdentifiers(b, a);
