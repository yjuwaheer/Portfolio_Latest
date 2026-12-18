import React from "react";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { keyFor, KEYPAD, press, withCommas } from "../../../lib/laptop/calculator";

const NAMES: Record<string, string> = {
  "÷": "Divide",
  "×": "Times",
  "−": "Minus",
  "+": "Plus",
  "=": "Equals",
  "±": "Change the sign",
  "%": "Percent",
  AC: "Clear all",
  C: "Clear",
};

const CalculatorProgram = () => {
  const { computer, state } = useScreen();
  const { calc } = state;
  const clear = calc.shown !== "0" || calc.operator ? "C" : "AC";
  const shown = withCommas(calc.shown);
  const size = shown.length > 13 ? 24 : shown.length > 10 ? 32 : 44;
  const tap = (key: string) => computer.put("calc", press(computer.state.calc, key));

  const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = keyFor(event.key, clear);
    if (!key) return;
    event.preventDefault();
    tap(key);
    // The key on the screen goes down too.
    const button = event.currentTarget.querySelector(
      `[data-key="${key === "C" ? "AC" : key}"]`
    );
    button?.setAttribute("data-down", "");
    window.setTimeout(() => button?.removeAttribute("data-down"), 120);
  };

  return (
    <div
      className="os-calculator"
      tabIndex={0}
      data-first=""
      aria-label="Calculator. Type a sum, or press the keys."
      onKeyDown={keyDown}
    >
      <div className="os-calculator-display">
        <span>{calc.sum || " "}</span>
        <output aria-live="polite" style={{ fontSize: size }}>
          {shown}
        </output>
      </div>
      <div className="os-keypad">
        {KEYPAD.map((key) => {
          const shownKey = key === "AC" ? clear : key;
          const kind = /[÷×−+=]/.test(shownKey)
            ? "operator"
            : /^(AC|C|±|%)$/.test(shownKey)
            ? "function"
            : "digit";
          const lit = calc.operator === shownKey && calc.fresh;
          return (
            <button
              key={key}
              type="button"
              tabIndex={-1}
              data-key={key}
              data-kind={kind}
              data-wide={key === "0" ? "" : undefined}
              data-lit={lit ? "" : undefined}
              aria-label={NAMES[shownKey]}
              onClick={() => tap(shownKey)}
            >
              {shownKey}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CalculatorProgram;
