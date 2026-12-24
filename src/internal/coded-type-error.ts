export type ErrorCode =
  | "ERR_INVALID_VERSION"
  | "ERR_INVALID_COMPARATOR"
  | "ERR_INVALID_RANGE"
  | "ERR_INVALID_OPERATOR"
  | "ERR_INVALID_ARG_TYPE";

export const codedTypeError = (code: ErrorCode, message: string) => Object.assign(new TypeError(message), { code });
