export const decorationTypes = ["star", "orb", "ribbon", "leaf", "candle"] as const;
export type DecorationType = (typeof decorationTypes)[number];
