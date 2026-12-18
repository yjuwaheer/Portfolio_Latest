import React, { useMemo } from "react";
// Components
import AllApps from "./AllApps";
import Dock from "./Dock";
import FileButton from "./FileButton";
import { TowerMark } from "./Icon";
import LaptopWindow, { Fan } from "./LaptopWindow";
import MenuBar from "./MenuBar";
import Notifications from "./Notifications";
import Painting from "./Painting";
import PhotoArt from "./PhotoArt";
import Popovers from "./Popovers";
import Scene from "./Scene";
import Search from "./Search";
import Widgets from "./Widgets";
// Context
import { ScreenContext, useScreen } from "../../contexts/LaptopContext";
// Lib
import Computer, { OpenWindow } from "../../lib/laptop/Computer";
import { isWithin } from "../../lib/laptop/files";
import { desktopMenu } from "../../lib/laptop/menus";
import { px } from "../../lib/laptop/numbers";
import { DOCK_HEIGHT, MENU_BAR, partBox } from "../../lib/laptop/programs";
import { skyAt, sunShareAt } from "../../lib/laptop/sky";
import { clockOf, inStJohns } from "../../lib/laptop/time";
// Styles
import "./laptop.css";

const INK = "#17151F";
const WHITE = "#FFFFFF";
// The one color of wallpaper that is too dark for dark letters.
const SLATE = "#3D4A63";

// What is behind everything, with a clock on it while nobody is signed in.
const Wallpaper = () => {
  const { now, wallpaper, fileTree, hours24 } = useScreen().state;
  const sky = skyAt(now);
  const picture = fileTree[wallpaper];
  const photo = picture?.kind === "photo" && !isWithin(fileTree, "trash", wallpaper);
  const painting = picture?.kind === "painting" ? picture : undefined;
  const plain = wallpaper.startsWith("#");
  const dark = picture || plain ? wallpaper === SLATE : /night|dusk/.test(sky);

  return (
    <div className="os-wallpaper">
      {photo && <PhotoArt file={picture} />}
      {painting && <Painting strokes={painting.strokes} fill />}
      {!painting && plain && (
        <div className="os-plain" style={{ background: wallpaper }} />
      )}
      {!picture && !plain && (
        <Scene
          sky={sky}
          sun={sunShareAt(now)}
          from={wallpaper === "hill" ? "hill" : "row"}
        />
      )}
      <div className="os-lock-clock" style={{ color: dark ? WHITE : INK }}>
        <span>
          {inStJohns(now, { weekday: "long", month: "long", day: "numeric" })}
        </span>
        <b>{clockOf(now, hours24, true)}</b>
      </div>
    </div>
  );
};

// Every window side by side, from left to right as they were.
const fanOut = (windows: OpenWindow[], width: number, height: number) => {
  const shown = windows
    .filter(({ away, closing }) => !away && !closing)
    .sort((a, b) => a.x + a.width / 2 - b.x - b.width / 2);
  const count = shown.length;
  const columns = count < 2 ? 1 : count < 5 ? 2 : 3;
  const rows = Math.ceil(count / columns);
  const cellWidth = (width - 48) / columns;
  const cellHeight = (height - MENU_BAR - DOCK_HEIGHT - 40) / rows;
  const fans: Record<string, Fan> = {};
  shown.forEach((open, index) => {
    const row = Math.floor(index / columns);
    const inRow = Math.min(columns, count - row * columns);
    const x = 24 + ((columns - inRow) * cellWidth) / 2 + ((index % columns) + 0.5) * cellWidth;
    const y = MENU_BAR + 20 + (row + 0.5) * cellHeight;
    const scale = Math.min(
      1,
      (cellWidth - 36) / open.width,
      (cellHeight - 36) / open.height
    );
    fans[open.id] = {
      x: Math.round(x - open.x - open.width / 2),
      y: Math.round(y - open.y - open.height / 2),
      scale: Number(scale.toFixed(3)),
    };
  });
  return fans;
};

// Files, windows and the dock.
const Desktop = () => {
  const { computer, state, wide, width, height, small } = useScreen();
  const { power, fileTree, windows, landing, widgets, spread } = state;
  const { search, allApps, banners, popover } = state;
  const part = landing && partBox(landing, { width, height });
  const files = Object.keys(fileTree).filter(
    (id) => fileTree[id].in === "desktop"
  );
  const fans = spread && wide && !small ? fanOut(windows, width, height) : undefined;

  return (
    <div
      className="os-desktop"
      inert={power === "on" ? undefined : ""}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          computer.set({ selected: undefined });
        }
      }}
    >
      {widgets && <Widgets />}
      {wide &&
        files.map((id, index) => (
          <FileButton key={id} id={id} onDesktop={index} />
        ))}
      {part && (
        <div
          className="os-landing"
          style={{
            left: px(part.x),
            top: px(part.y),
            width: px(part.width),
            height: px(part.height),
          }}
        />
      )}
      {fans && (
        <div className="os-spread" onPointerDown={() => computer.spreadOut(false)} />
      )}
      {windows.map((open) => (
        <LaptopWindow key={open.id} open={open} fan={fans?.[open.id]} />
      ))}
      <Dock />
      <MenuBar />
      <Popovers />
      {!small && wide && allApps && <AllApps />}
      {!small && search !== undefined && <Search />}
      {!small && popover !== "month" && banners.length > 0 && <Notifications />}
      {!small && wide && power === "on" && (
        <i
          className="os-corner"
          aria-hidden="true"
          onPointerOver={(event) => {
            if (event.pointerType === "mouse") computer.spreadOut(!state.spread);
          }}
        />
      )}
    </div>
  );
};

// A black screen: it is off, asleep or starting.
const Blackout = () => {
  const { power } = useScreen().state;
  const dark = power === "off" || power === "sleep" || power === "starting";

  return (
    <div className="os-blackout" aria-hidden={dark ? undefined : true}>
      {power === "starting" && (
        <span role="status" aria-label="Starting">
          <TowerMark />
          <i>
            <i />
          </i>
        </span>
      )}
    </div>
  );
};

const Screen = () => {
  const { computer, state, wide, small } = useScreen();
  const { power, controls, widgets } = state;
  const names = ["os", wide ? "os-wide" : "os-narrow"];
  if (small) names.push("os-small");
  if (computer.first()) names.push("os-busy");
  if (!wide && widgets) names.push("os-with-widgets");

  return (
    <div
      className={names.join(" ")}
      data-power={power}
      onPointerDownCapture={(event) => {
        computer.byTouch = event.pointerType === "touch";
      }}
      onContextMenu={(event) => {
        const target = event.target as Element;
        // Words keep the menu of the browser, to copy and paste them.
        if (target.closest("input, textarea, a, .os-terminal, .os-article")) {
          return;
        }
        event.preventDefault();
        if (wide && power === "on" && target.matches(".os-desktop")) {
          computer.openMenu(event, desktopMenu(computer));
        }
      }}
    >
      <Wallpaper />
      <Desktop />
      {power === "locked" && !small && (
        <button
          type="button"
          className="os-unlock"
          onClick={() => computer.unlock()}
        >
          <span>Press to sign in as guest</span>
        </button>
      )}
      <i
        className="os-night-shift"
        aria-hidden="true"
        style={{ opacity: controls.night ? 0.42 : 0 }}
      />
      <i
        className="os-dim"
        aria-hidden="true"
        style={{ opacity: Math.round((1 - controls.bright) * 80) / 100 }}
      />
      <Blackout />
      <span aria-hidden="true" className="os-notch" />
    </div>
  );
};

interface Props {
  computer: Computer;
  wide: boolean;
  width: number;
  height: number;
  small?: boolean;
}

/**
 * What is on the screen of the laptop. The one on the home page shows the same
 * computer, only small.
 */
const LaptopScreen = ({ computer, wide, width, height, small }: Props) => {
  const screen = useMemo(
    () => ({ computer, wide, width, height, small: !!small }),
    [computer, wide, width, height, small]
  );

  return (
    <ScreenContext.Provider value={screen}>
      <Screen />
    </ScreenContext.Provider>
  );
};

export default LaptopScreen;
