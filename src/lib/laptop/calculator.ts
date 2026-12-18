export type Operator = "+" | "−" | "×" | "÷";

export interface Calculator {
  // What the display shows.
  shown: string;
  // The sum above it, such as "6.5 × 13 =".
  sum: string;
  total?: number;
  operator?: Operator;
  // The next digit starts a new number.
  fresh: boolean;
}

export const FIRST_CALCULATOR: Calculator = { shown: "0", sum: "", fresh: true };

// The keys, in the order they sit on the keypad.
export const KEYPAD = [
  "AC",
  "±",
  "%",
  "÷",
  "7",
  "8",
  "9",
  "×",
  "4",
  "5",
  "6",
  "−",
  "1",
  "2",
  "3",
  "+",
  "0",
  ".",
  "=",
];

export const isOperator = (key: string): key is Operator =>
  key === "+" || key === "−" || key === "×" || key === "÷";

const work = (a: number, b: number, operator: Operator) => {
  if (operator === "+") return a + b;
  if (operator === "−") return a - b;
  if (operator === "×") return a * b;
  return b === 0 ? NaN : a / b;
};

// A number as the display shows it, without the noise of floating point.
export const nice = (value: number) => {
  if (!Number.isFinite(value)) return "Not a number";
  const rounded = Number(value.toPrecision(12));
  const tiny = Math.abs(rounded) < 1e-9 && rounded !== 0;
  return Math.abs(rounded) >= 1e15 || tiny
    ? rounded.toExponential(6).replace(/\.?0+e/, "e")
    : String(rounded);
};

// The same, with commas: 12,345.6
export const withCommas = (shown: string) => {
  if (!/^-?\d/.test(shown) || shown.includes("e")) return shown;
  const [whole, part] = shown.split(".");
  return (
    (whole === "-0" ? "-0" : Number(whole).toLocaleString("en-US")) +
    (part !== undefined ? `.${part}` : "")
  );
};

// What pressing a key does.
export const press = (calculator: Calculator, key: string): Calculator => {
  let { shown, sum, total, operator, fresh } = calculator;
  const value = parseFloat(shown);

  if (key === "AC") return FIRST_CALCULATOR;
  if (/^[0-9]$/.test(key)) {
    if (fresh || shown === "0") shown = key;
    else if (shown.replace(/[-.]/g, "").length < 15) shown += key;
    fresh = false;
  } else if (key === ".") {
    if (fresh) shown = "0.";
    else if (!shown.includes(".")) shown += ".";
    fresh = false;
  } else if (key === "C") {
    shown = "0";
    fresh = true;
  } else if (key === "⌫") {
    if (!fresh) {
      const single = shown.length < 2 || shown === "-0" || /^-\d$/.test(shown);
      shown = single ? "0" : shown.slice(0, -1);
    }
  } else if (key === "±") {
    if (shown !== "0" && Number.isFinite(value)) {
      shown = shown[0] === "-" ? shown.slice(1) : `-${shown}`;
    }
  } else if (key === "%") {
    const adding = total !== undefined && (operator === "+" || operator === "−");
    shown = nice(adding ? ((total as number) * value) / 100 : value / 100);
    fresh = true;
  } else if (key === "=") {
    if (!operator || total === undefined) return calculator;
    sum = `${nice(total)} ${operator} ${nice(value)} =`;
    shown = nice(work(total, value, operator));
    total = undefined;
    operator = undefined;
    fresh = true;
  } else if (isOperator(key)) {
    if (total !== undefined && operator && !fresh) {
      total = work(total, value, operator);
      shown = nice(total);
    } else if (Number.isFinite(value)) total = value;
    operator = key;
    sum = `${nice(total as number)} ${key}`;
    fresh = true;
  }
  return { shown, sum, total, operator, fresh };
};

// What a key on the keyboard means here.
export const keyFor = (key: string, clear: string): string | undefined => {
  const keys: Record<string, string> = {
    "*": "×",
    x: "×",
    "/": "÷",
    "-": "−",
    "+": "+",
    Enter: "=",
    "=": "=",
    Backspace: "⌫",
    Delete: "AC",
    c: clear,
    ",": ".",
    ".": ".",
    "%": "%",
  };
  return keys[key] || (/^[0-9]$/.test(key) ? key : undefined);
};
