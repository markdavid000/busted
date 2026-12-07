export const TIPS = ["wild-ones", "at-least", "how-to-raise", "call-bluff"] as const;

export type Tip = (typeof TIPS)[number];
