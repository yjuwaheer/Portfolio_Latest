import React from "react";
// Components
import Icon, { IconName } from "./Icon";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { comingUp, whenOf } from "../../lib/laptop/calendar";
import { px } from "../../lib/laptop/numbers";
import { clockOf, dayOf, inStJohns, monthOf } from "../../lib/laptop/time";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

// What is coming up, and the notifications you missed.
const Today = () => {
  const { computer, state } = useScreen();
  const { events, now, hours24, notices } = state;
  const today = dayOf(now);
  const next = comingUp(events, today, 21);

  return (
    <>
      <h4>Up next</h4>
      {next.length ? (
        <ul className="os-coming">
          {next.map((event) => (
            <li key={`${event.id}.${event.away}`}>
              <b>{event.name}</b>
              <span>{whenOf(event, today, hours24)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>Nothing in the next three weeks.</p>
      )}
      <h4>
        Notifications
        {notices.length > 0 && (
          <button
            type="button"
            className="os-link"
            onClick={() => computer.set({ notices: [] })}
          >
            Clear
          </button>
        )}
      </h4>
      {notices.length ? (
        <ul className="os-coming">
          {notices.slice(0, 4).map((notice) => (
            <li key={notice.id}>
              <b>{notice.title}</b>
              <span>{notice.text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>No notifications.</p>
      )}
    </>
  );
};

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
      <Today />
    </div>
  );
};

const Tile = ({
  name,
  more,
  icon,
  on,
  onClick,
}: {
  name: string;
  more: string;
  icon: IconName;
  on: boolean;
  onClick: () => void;
}) => (
  <button type="button" className="os-tile" aria-pressed={on} onClick={onClick}>
    <i>
      <Icon name={icon} thickness={2.2} />
    </i>
    <span>
      <b>{name}</b>
      <span>{more}</span>
    </span>
  </button>
);

// Wi‑Fi, Do Not Disturb, Night Shift, key sounds, the brightness and the sound.
const ControlCentre = () => {
  const { computer, state } = useScreen();
  const { controls, clicks, volume } = state;
  const online = navigator.onLine !== false;
  const wifi = !controls.wifi ? "Off" : online ? "Signal Hill Guest" : "No internet";

  return (
    <div
      className="os-popover os-control-centre"
      role="dialog"
      aria-label="Control Centre"
    >
      <div className="os-tiles-2">
        <Tile
          name="Wi‑Fi"
          more={wifi}
          icon={controls.wifi ? "wifi" : "wifiOff"}
          on={controls.wifi}
          onClick={() => computer.control({ wifi: !controls.wifi })}
        />
        <Tile
          name="Do Not Disturb"
          more={controls.focus ? "On. Banners wait" : "Off"}
          icon="moon"
          on={controls.focus}
          onClick={() => computer.control({ focus: !controls.focus })}
        />
        <Tile
          name="Night Shift"
          more={controls.night ? "Warmer colours" : "Off"}
          icon="dusk"
          on={controls.night}
          onClick={() => computer.control({ night: !controls.night })}
        />
        <Tile
          name="Key sounds"
          more={clicks ? "On" : "Off"}
          icon="keys"
          on={clicks}
          onClick={() => computer.set({ clicks: !clicks })}
        />
      </div>
      <label className="os-slider-row">
        <span>Display</span>
        <Icon name="sun" size={17} />
        <input
          type="range"
          min={0.3}
          max={1}
          step={0.02}
          value={controls.bright}
          onChange={(event) =>
            computer.control({ bright: Number(event.target.value) })
          }
        />
      </label>
      <label className="os-slider-row">
        <span>Sound</span>
        <Icon name={volume ? "sound" : "mute"} size={17} />
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) => computer.set({ volume: Number(event.target.value) })}
        />
      </label>
      <button
        type="button"
        className="os-link"
        onClick={() => computer.start("settings")}
      >
        Settings…
      </button>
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
      {popover === "controls" && <ControlCentre />}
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
