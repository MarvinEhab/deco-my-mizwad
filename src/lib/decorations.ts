export const decorationTypes = [
  "lamb",
  "dove",
  "candle",
  "bell",
  "straw",
  "gold",
  "frankincense",
  "myrrh",
  "staff",
  "kahk",
] as const;
export type DecorationType = (typeof decorationTypes)[number];
