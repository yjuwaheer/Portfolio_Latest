import React from "react";

interface Props<Key extends string> {
  label: string;
  // [key, name] for each choice.
  choices: [Key, string][];
  value: Key;
  onPick: (key: Key) => void;
}

// A row of buttons, one of which is pressed.
const Segments = <Key extends string>({
  label,
  choices,
  value,
  onPick,
}: Props<Key>) => (
  <div className="os-segments" role="group" aria-label={label}>
    {choices.map(([key, name]) => (
      <button
        key={key}
        type="button"
        aria-pressed={value === key}
        onClick={() => onPick(key)}
      >
        {name}
      </button>
    ))}
  </div>
);

export default Segments;
