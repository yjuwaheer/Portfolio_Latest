import React from "react";
// Context
import { useMemory } from "../../contexts/MemoryContext";

interface Props {
  id: string;
  name: string;
  screens: [string, string][];
}

/** Screenshots to flip through. */
const Screens = ({ id, name, screens }: Props) => {
  const [shown, setShown] = useMemory(`screens ${id}`, 0);
  const [title, image] = screens[shown];

  return (
    <div className="flex min-h-0 min-w-0 flex-[1_1_0] flex-col gap-[10px]">
      <img
        src={image}
        alt={`${name}, ${title} screen`}
        draggable={false}
        className="min-h-0 w-full flex-[1_1_0] object-contain"
      />
      <div
        role="group"
        aria-label="Screens"
        className="flex flex-wrap justify-center gap-[4px]"
      >
        {screens.map(([label], index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === shown}
            className="pill"
            onClick={() => setShown(() => index)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Screens;
