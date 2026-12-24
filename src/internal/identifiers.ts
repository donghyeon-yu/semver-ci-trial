const numeric = /^[0-9]+$/;

const order = <T extends string | number>(a: T, b: T) => {
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
};

const withoutLeadingZeros = (digits: string) => digits.replace(/^0+/, "");

const compareDigits = (a: string, b: string) => {
  const significantA = withoutLeadingZeros(a);
  const significantB = withoutLeadingZeros(b);
  return order(significantA.length, significantB.length) || order(significantA, significantB);
};

export const compareIdentifiers = (a: string | number, b: string | number) => {
  if (typeof a === "number" && typeof b === "number") {
    return order(a, b);
  }

  const textA = String(a);
  const textB = String(b);
  const anum = numeric.test(textA);
  const bnum = numeric.test(textB);

  if (anum && bnum) {
    return compareDigits(textA, textB);
  }
  if (anum) {
    return -1;
  }
  if (bnum) {
    return 1;
  }
  return order(textA, textB);
};

export const rcompareIdentifiers = (a: string | number, b: string | number) => compareIdentifiers(b, a);
