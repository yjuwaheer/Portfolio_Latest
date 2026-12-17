import React from "react";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { px } from "../../lib/laptop/numbers";
import { clockOf, inStJohns, monthOf } from "../../lib/laptop/time";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

const Calendar = () => {
  const { now, hours24 } = useScreen().state;
  const { today, first, days } = monthOf(now);
  const here = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: !hours24,
  });

  return (
    <div className="os-popover os-calendar" role="dialog" aria-label="Calendar">
      <b>
        {inStJohns(now, { weekday: "long", month: "long", day: "numeric" })}
      </b>
      <div className="os-days">
        {DAYS.map((day, index) => (
          <b key={index}>{day}</b>
        ))}
        {Array.from({ length: days }, (_, index) => (
          <span
            key={index}
            data-today={index + 1 === today ? "" : undefined}
            style={index ? undefined : { gridColumnStart: first + 1 }}
          >
            {index + 1}
          </span>
        ))}
      </div>
      <p>In St. John’s: {clockOf(now, hours24)}</p>
      <p>Where you are: {here}</p>
    </div>
  );
};

const Volume = () => {
  const { computer, state } = useScreen();

  return (
    <label className="os-popover os-volume">
      Volume
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={state.volume}
        onChange={(event) =>
          computer.set({ volume: Number(event.target.value) })
        }
      />
    </label>
  );
};

const STEPS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

const Menu = () => {
  const { computer, state } = useScreen();
  const { menu } = state;
  if (!menu) return null;

  return (
    <div
      className="os-menu"
      role="menu"
      style={{ left: px(menu.x), top: px(menu.y) }}
      onKeyDown={(event) => {
        const step = STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        const all = Array.from(event.currentTarget.querySelectorAll("button"));
        const at = all.indexOf(document.activeElement as HTMLButtonElement);
        all[(at + step + all.length) % all.length].focus();
      }}
    >
      {menu.items.map((item, index) =>
        item ? (
          <button
            key={index}
            type="button"
            role="menuitem"
            onClick={() => {
              computer.set({ menu: undefined });
              item.act();
            }}
          >
            {item.name}
          </button>
        ) : (
          <hr key={index} />
        )
      )}
    </div>
  );
};

// What lies on top of everything else on the screen.
const Popovers = () => {
  const { computer, state } = useScreen();
  const { menu, popover, message } = state;

  return (
    <>
      {(menu || popover) && (
        <div
          className="os-backdrop"
          onPointerDown={() => computer.closeMenus()}
        />
      )}
      {popover === "month" && <Calendar />}
      {popover === "volume" && <Volume />}
      <Menu />
      {message && (
        <p className="os-message" role="status">
          {message}
        </p>
      )}
    </>
  );
};

export default Popovers;
