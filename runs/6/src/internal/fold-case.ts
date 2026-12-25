export const foldCase = <Value extends string | number | undefined>(value: Value, ignoreCase: boolean | undefined) =>
  ignoreCase && typeof value === "string" ? value.toLowerCase() : value;
