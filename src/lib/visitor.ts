import type { System } from "../data/systems";

export type Visitor = System | "iphone" | "ipad" | "unknown";

// What the visitor is on, as far as their browser tells.
export const getVisitor = (): Visitor => {
  const { userAgent, maxTouchPoints } = navigator;
  const is = (name: RegExp) => name.test(userAgent);

  if (is(/android/i)) return "android";
  if (is(/iphone|ipod/i)) return "iphone";
  // An iPad says it is a Mac, but no Mac has a touch screen.
  if (is(/ipad/i) || (is(/macintosh/i) && maxTouchPoints > 1)) return "ipad";
  if (is(/windows/i)) return "windows";
  if (is(/macintosh/i)) return "mac";
  return is(/linux|x11/i) ? "linux" : "unknown";
};
