import React from "react";
// Data
import { FROM_THE_FRONT, KEYS, LETTERS } from "../../data/laptop";
// Lib
import { px } from "../../lib/laptop/numbers";

// The keys without a letter on them.
const OTHERS: Record<string, string> = {
  " ": "space",
  alt: "3.1",
  backspace: "0.9",
  control: "3.1",
  enter: "2.9",
  escape: "0.0",
  meta: "3.8",
  shift: "3.0",
  tab: "1.0",
};
const ANY_OTHER = "3.9";

// Which of them is the key you press.
const keyFor = (pressed: string): string => {
  const key = pressed.toLowerCase();
  if (key.length === 1) {
    const row = LETTERS.findIndex((letters) => letters.includes(key));
    if (row >= 0) return `${row}.${LETTERS[row].indexOf(key)}`;
    const number = "1234567890".indexOf(key);
    if (number >= 0) return `0.${number}`;
  }
  return OTHERS[key] || ANY_OTHER;
};

interface Props {
  // Of the picture of the laptop.
  width: number;
  height: number;
}

// Each key is the part of the picture where it is, so that it can go down.
const Keyboard = React.memo(({ width, height }: Props) => (
  <div aria-hidden="true" className="room-keyboard">
    {Object.entries(KEYS).map(([name, [left, top, right, bottom]]) => (
      <i
        key={name}
        data-key={name}
        className="room-key"
        style={{
          left: px(left * width),
          top: px(top * height),
          width: px((right - left) * width),
          height: px((bottom - top) * height),
          borderRadius: px(width * 0.005),
        }}
      >
        <span
          style={{
            backgroundImage: `url(${FROM_THE_FRONT})`,
            backgroundSize: `${px(width)} ${px(height)}`,
            backgroundPosition: `${px(-left * width)} ${px(-top * height)}`,
          }}
        />
      </i>
    ))}
  </div>
));

// For how long a key stays down.
const DOWN = 130;
const timers = new Map<Element, number>();

export const pressKey = (laptop: HTMLElement | null, pressed: string) => {
  const key = laptop?.querySelector(`[data-key="${keyFor(pressed)}"]`);
  if (!key) return;
  key.setAttribute("data-down", "");
  window.clearTimeout(timers.get(key));
  const up = () => {
    timers.delete(key);
    key.removeAttribute("data-down");
  };
  timers.set(key, window.setTimeout(up, DOWN));
};

export default Keyboard;
