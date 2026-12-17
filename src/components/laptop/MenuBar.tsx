import React from "react";
// Components
import Icon, { TowerMark } from "./Icon";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { MenuItem } from "../../lib/laptop/Computer";
import { laptopMenu, programMenu } from "../../lib/laptop/menus";
import { PROGRAMS } from "../../lib/laptop/programs";
import { clockOf, inStJohns } from "../../lib/laptop/time";

const Battery = ({ level }: { level: number }) => {
  const percent = `${Math.round(level * 100)}%`;

  return (
    <span className="os-battery" title="Your battery">
      <i>
        <i style={{ width: percent }} />
      </i>
      {percent}
    </span>
  );
};

// The bar at the top of the screen.
const MenuBar = () => {
  const { computer, state, wide } = useScreen();
  const { popover, volume, now, hours24 } = state;
  const first = computer.first();
  const time = clockOf(now, hours24);
  const date = inStJohns(now, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).replace(",", "");

  const openUnder = (event: React.MouseEvent, items: MenuItem[]) =>
    computer.openMenu(event, items, event.currentTarget);
  const toggle = (name: "month" | "volume") =>
    computer.set({ popover: popover === name ? undefined : name });

  const mark = (
    <button
      type="button"
      className="os-mark"
      aria-label="Laptop menu"
      aria-haspopup="menu"
      onClick={(event) => openUnder(event, laptopMenu(computer))}
    >
      <TowerMark />
    </button>
  );

  return (
    <div className="os-menu-bar">
      <div>
        {wide ? (
          <>
            {mark}
            <button
              type="button"
              className="os-program-name"
              aria-haspopup="menu"
              onClick={(event) =>
                openUnder(event, programMenu(computer, first))
              }
            >
              {first ? PROGRAMS[first.id].name : "Desktop"}
            </button>
          </>
        ) : (
          <button type="button" onClick={() => computer.leave()}>
            <Icon name="leave" />
            Leave
          </button>
        )}
      </div>
      <div>
        {wide && computer.battery && <Battery level={computer.battery.level} />}
        {wide && (
          <button
            type="button"
            aria-label="Volume"
            aria-expanded={popover === "volume"}
            onClick={() => toggle("volume")}
          >
            <Icon name={volume ? "sound" : "mute"} />
          </button>
        )}
        <button
          type="button"
          aria-label={`Calendar, ${time}`}
          aria-expanded={popover === "month"}
          onClick={() => toggle("month")}
        >
          {wide ? `${date}  ${time}` : clockOf(now, hours24, true)}
        </button>
        {!wide && mark}
      </div>
    </div>
  );
};

export default MenuBar;
