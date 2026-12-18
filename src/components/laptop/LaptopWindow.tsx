import React from "react";
// Components
import AboutProgram from "./programs/AboutProgram";
import BeatsProgram from "./programs/BeatsProgram";
import BrowserProgram from "./programs/BrowserProgram";
import CalculatorProgram from "./programs/CalculatorProgram";
import CalendarProgram from "./programs/CalendarProgram";
import CameraProgram from "./programs/CameraProgram";
import CardsProgram from "./programs/CardsProgram";
import ClockProgram from "./programs/ClockProgram";
import FilesProgram from "./programs/FilesProgram";
import MinesProgram from "./programs/MinesProgram";
import NotesProgram from "./programs/NotesProgram";
import PaintProgram from "./programs/PaintProgram";
import PhotosProgram from "./programs/PhotosProgram";
import SettingsProgram from "./programs/SettingsProgram";
import TerminalProgram from "./programs/TerminalProgram";
import WeatherProgram from "./programs/WeatherProgram";
// Context
import { useScreen } from "../../contexts/LaptopContext";
// Lib
import { OpenWindow } from "../../lib/laptop/Computer";
import { px } from "../../lib/laptop/numbers";
import {
  MENU_BAR_PHONE,
  openingBox,
  ProgramId,
  PROGRAMS,
} from "../../lib/laptop/programs";

const INSIDE: Record<ProgramId, () => JSX.Element> = {
  files: FilesProgram,
  browser: BrowserProgram,
  notes: NotesProgram,
  paint: PaintProgram,
  beats: BeatsProgram,
  mines: MinesProgram,
  terminal: TerminalProgram,
  settings: SettingsProgram,
  about: AboutProgram,
  clock: ClockProgram,
  calc: CalculatorProgram,
  calendar: CalendarProgram,
  weather: WeatherProgram,
  camera: CameraProgram,
  photos: PhotosProgram,
  cards: CardsProgram,
};

// Where a window goes when every window is shown side by side, and how small.
export interface Fan {
  x: number;
  y: number;
  scale: number;
}

interface DotProps {
  kind: "close" | "away" | "fill";
  name: string;
  program: string;
  path: string;
  onClick: () => void;
}

const Dot = ({ kind, name, program, path, onClick }: DotProps) => (
  <button
    type="button"
    data-dot={kind}
    aria-label={`${name} ${program}`}
    title={name}
    onClick={onClick}
  >
    <i>
      <svg aria-hidden="true" viewBox="0 0 10 10">
        <path d={path} />
      </svg>
    </i>
  </button>
);

const MINUS = "M2 5h6";
const PLUS = "M5 2v6M2 5h6";
const CROSS = "M2.5 2.5l5 5M7.5 2.5l-5 5";

// A program, in a window of its own. On a phone it fills the screen.
const LaptopWindow = ({ open, fan }: { open: OpenWindow; fan?: Fan }) => {
  const { computer, state, wide, width, height, small } = useScreen();
  const { id, away, opening, closing, door, before, order } = open;
  const { name, fixed } = PROGRAMS[id];
  const first = computer.first() === open;
  const Inside = INSIDE[id];

  const box = () => {
    if (!wide) {
      return {
        x: 0,
        y: MENU_BAR_PHONE,
        width,
        height: height - MENU_BAR_PHONE,
      };
    }
    // The small screen of a phone's home page shows the windows of a wide one.
    const onPhone = small && !computer.stand.wide;
    return onPhone ? openingBox(id, 0, { width, height }) : open;
  };
  const place = box();

  // A note or a painting gives its name to its window.
  const file = id === "notes" || id === "paint" ? state[id].open : undefined;
  const title = (file && state.fileTree[file]?.name) || name;

  const grips = {
    onPointerMove: (event: React.PointerEvent) => computer.drag(event),
    onPointerUp: () => computer.drop(),
    onPointerCancel: () => computer.drop(),
  };

  return (
    <section
      className="os-window"
      data-window={id}
      data-first-window={first ? "" : undefined}
      data-away={away ? "" : undefined}
      data-moving={closing ? "closing" : opening ? "opening" : undefined}
      aria-label={name}
      tabIndex={-1}
      style={
        {
          left: px(place.x),
          top: px(place.y),
          width: px(place.width),
          height: px(place.height),
          zIndex: order,
          transform: fan
            ? `translate(${px(fan.x)}, ${px(fan.y)}) scale(${fan.scale})`
            : undefined,
          "--door-x": px(door ? door.x - place.x - place.width / 2 : 0),
          "--door-y": px(
            door ? door.y - place.y - place.height / 2 : place.height / 2
          ),
        } as React.CSSProperties
      }
      onPointerDown={() => computer.toFront(id)}
    >
      <div
        className="os-window-bar"
        onPointerDown={(event) => computer.grab(event, id)}
        {...grips}
        onDoubleClick={(event) => {
          if (!(event.target as Element).closest("button")) computer.fill(id);
        }}
      >
        <span className="os-dots">
          <Dot
            kind="close"
            name="Close"
            program={name}
            path={CROSS}
            onClick={() => computer.close(id)}
          />
          {wide && (
            <Dot
              kind="away"
              name="Put away"
              program={name}
              path={MINUS}
              onClick={() => computer.putAway(id)}
            />
          )}
          {wide && !fixed && (
            <Dot
              kind="fill"
              name={before ? "Make smaller" : "Fill the screen"}
              program={name}
              path={before ? MINUS : PLUS}
              onClick={() => computer.fill(id)}
            />
          )}
        </span>
        <h2>{title}</h2>
      </div>
      <div className="os-window-body" inert={fan ? "" : undefined}>
        <Inside />
      </div>
      {fan && (
        <button
          type="button"
          className="os-window-pick"
          aria-label={`Go to ${title}`}
          onClick={() => {
            computer.spreadOut(false);
            computer.start(id);
          }}
        >
          <span style={{ fontSize: px(15 / fan.scale) }}>{title}</span>
        </button>
      )}
      {wide && !fixed && (
        <span
          aria-hidden="true"
          className="os-window-corner"
          onPointerDown={(event) => computer.grab(event, id, true)}
          {...grips}
        />
      )}
    </section>
  );
};

export default LaptopWindow;
