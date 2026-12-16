export interface Sum {
  /** What the screen shows. */
  display: string;
  /** The number waiting for the rest of the sum. */
  held: number | null;
  operator: string;
  /** The next digit starts a new number. */
  fresh: boolean;
}

export const EMPTY_SUM: Sum = {
  display: "0",
  held: null,
  operator: "",
  fresh: true,
};

const MAX_DIGITS = 9;

const work = (a: number, operator: string, b: number): number => {
  if (operator === "+") return a + b;
  if (operator === "-") return a - b;
  if (operator === "x") return a * b;
  return a / b;
};

/** What the calculator shows after a key. */
export function press(sum: Sum, key: string): Sum {
  if (key === "AC") return EMPTY_SUM;
  if (key === "C") return { ...sum, display: "0", fresh: true };
  if (key === "±") {
    if (!parseFloat(sum.display)) return sum;
    const negative = sum.display.startsWith("-");
    return {
      ...sum,
      display: negative ? sum.display.slice(1) : "-" + sum.display,
    };
  }

  if (/[\d.]/.test(key)) {
    const typed = sum.fresh ? "" : sum.display;
    if (key === "." && typed.includes(".")) return sum;
    if (typed.replace(/\D/g, "").length >= MAX_DIGITS) return sum;
    const start = key === "." ? typed || "0" : typed === "0" ? "" : typed;
    return { ...sum, display: start + key, fresh: false };
  }

  const shown = parseFloat(sum.display);
  // Pressing a second operator in a row only changes which one it is.
  const complete =
    sum.operator && sum.held !== null && (!sum.fresh || key === "=");
  const result = complete
    ? work(sum.held as number, sum.operator, shown)
    : shown;
  const valid = Number.isFinite(result);
  return {
    display: valid ? String(+result.toPrecision(MAX_DIGITS)) : "Can't",
    held: key === "=" || !valid ? null : result,
    operator: key === "=" ? "" : key,
    fresh: true,
  };
}
