import React from "react";
// Context
import { useMemory } from "../../contexts/MemoryContext";
// Lib
import { EMPTY_SUM, press } from "../../lib/calculator";

const COLORS = ["#0369A1", "#C81E1E", "#C2410C", "#4F46E5", "#15803D"];

const CHANGE_COLOR = "◐";

const KEYS = [
  [CHANGE_COLOR, "AC", "C", "/"],
  ["7", "8", "9", "x"],
  ["4", "5", "6", "-"],
  ["1", "2", "3", "+"],
  ["±", "0", ".", "="],
].flat();

const LABELS: Record<string, string> = {
  [CHANGE_COLOR]: "Change colour",
  AC: "All clear",
  C: "Clear",
  "/": "Divide",
  x: "Multiply",
  "-": "Minus",
  "+": "Plus",
  "=": "Equals",
  "±": "Plus or minus",
  ".": "Point",
};

const Calculator = () => {
  const [sum, setSum] = useMemory("sum", EMPTY_SUM);
  const [color, setColor] = useMemory("calculator color", 0);

  return (
    <div className="flex min-h-0 min-w-0 flex-[1_1_0] items-center justify-center">
      <div
        className="flex h-[min(500px,100%)] w-[min(380px,100%)] flex-col rounded-[30px] border-4 border-ink p-[18px] short:p-[10px] text-white transition-colors duration-300"
        style={{ backgroundColor: COLORS[color] }}
      >
        <output
          aria-live="polite"
          className="block h-[84px] flex-none overflow-hidden px-[10px] text-right text-[56px] font-bold leading-[84px] short:h-[54px] short:text-[42px] short:leading-[54px] tracking-[-0.02em]"
        >
          {sum.display}
        </output>
        <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-4 gap-[6px]">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={LABELS[key] || key}
              className={`rounded-[40px] text-[24px] font-bold ${
                /[/x+=-]/.test(key) ? "bg-black/[0.28]" : "bg-black/[0.12]"
              }`}
              onClick={() =>
                key === CHANGE_COLOR
                  ? setColor((now) => (now + 1) % COLORS.length)
                  : setSum((now) => press(now, key))
              }
            >
              {key}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
