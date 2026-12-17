import React, { useMemo } from "react";
// Components
import Dock from "./Dock";
import FileButton from "./FileButton";
import { TowerMark } from "./Icon";
import LaptopWindow from "./LaptopWindow";
import MenuBar from "./MenuBar";
import Painting from "./Painting";
import Popovers from "./Popovers";
import Scene from "./Scene";
// Context
import { ScreenContext, useScreen } from "../../contexts/LaptopContext";
// Lib
import Computer from "../../lib/laptop/Computer";
import { desktopMenu } from "../../lib/laptop/menus";
import { px } from "../../lib/laptop/numbers";
import { partBox } from "../../lib/laptop/programs";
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
  const painting = fileTree[wallpaper];
  const plain = wallpaper.startsWith("#");
  const dark = painting || plain ? wallpaper === SLATE : /night|dusk/.test(sky);

  return (
    <div className="os-wallpaper">
      {painting && <Painting strokes={painting.strokes} fill />}
      {!painting && plain && (
        <div className="os-plain" style={{ background: wallpaper }} />
      )}
      {!painting && !plain && (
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

// Files, windows and the dock.
const Desktop = () => {
  const { computer, state, wide, width, height } = useScreen();
  const { power, fileTree, windows, landing } = state;
  const part = landing && partBox(landing, { width, height });
  const files = Object.keys(fileTree).filter(
    (id) => fileTree[id].in === "desktop"
  );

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
      {windows.map((open) => (
        <LaptopWindow key={open.id} open={open} />
      ))}
      <Dock />
      <MenuBar />
      <Popovers />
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
  const { power } = state;
  const names = ["os", wide ? "os-wide" : "os-narrow"];
  if (small) names.push("os-small");
  if (computer.first()) names.push("os-busy");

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
