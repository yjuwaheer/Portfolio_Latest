import React, { useState } from "react";
// Components
import { PictureArt } from "../PhotoArt";
import Scene from "../Scene";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { isWithin } from "../../../lib/laptop/files";
import { skyAt, sunShareAt } from "../../../lib/laptop/sky";

const COLORS = [
  ["Sky", "#BFE2FB"],
  ["Lilac", "#CFC8FF"],
  ["Moss", "#B9D9A8"],
  ["Slate", "#3D4A63"],
];

interface WallpaperProps {
  id: string;
  name: string;
  children: React.ReactNode;
}

const Wallpaper = ({ id, name, children }: WallpaperProps) => {
  const { computer, state } = useScreen();

  return (
    <button
      type="button"
      aria-pressed={state.wallpaper === id}
      onClick={() => computer.set({ wallpaper: id })}
    >
      <span className="os-thumbnail">{children}</span>
      {name}
    </button>
  );
};

type SwitchId = "hours24" | "clicks" | "widgets";

const Switch = ({ name, id }: { name: string; id: SwitchId }) => {
  const { computer, state } = useScreen();

  return (
    <label className="os-setting">
      {name}
      <input
        type="checkbox"
        role="switch"
        checked={state[id]}
        onChange={(event) => computer.set({ [id]: event.target.checked })}
      />
    </label>
  );
};

const SettingsProgram = () => {
  const { computer, state } = useScreen();
  const { fileTree, now, volume } = state;
  const [asking, setAsking] = useState(false);
  const light = { sky: skyAt(now), sun: sunShareAt(now) };
  // Paintings and photos, as long as they are not in the Trash.
  const pictures = Object.keys(fileTree).filter(
    (id) =>
      (fileTree[id].kind === "painting" || fileTree[id].kind === "photo") &&
      !isWithin(fileTree, "trash", id)
  );

  return (
    <div className="os-settings" tabIndex={0}>
      <h3>Wallpaper</h3>
      <div className="os-wallpapers">
        <Wallpaper id="row" name="Jellybean Row">
          <Scene from="row" {...light} />
        </Wallpaper>
        <Wallpaper id="hill" name="Signal Hill">
          <Scene from="hill" {...light} />
        </Wallpaper>
        {pictures.map((id) => (
          <Wallpaper key={id} id={id} name={fileTree[id].name}>
            <PictureArt file={fileTree[id]} />
          </Wallpaper>
        ))}
        {COLORS.map(([name, color]) => (
          <Wallpaper key={name} id={color} name={name}>
            <span className="os-plain" style={{ background: color }} />
          </Wallpaper>
        ))}
      </div>
      <p>
        The first two follow the daylight in St. John’s. Anything you paint
        shows up here too.
      </p>

      <h3>Clock and sound</h3>
      <Switch name="24-hour clock" id="hours24" />
      <Switch name="Sound when a key is pressed" id="clicks" />
      <label className="os-setting">
        Volume
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) =>
            computer.set({ volume: Number(event.target.value) })
          }
        />
      </label>

      <h3>Desktop</h3>
      <Switch name="Widgets on the desktop" id="widgets" />

      <h3>Start over</h3>
      <p>
        Puts the laptop back as it was when you first found it. Your notes and
        paintings go too.
      </p>
      {asking ? (
        <div className="os-answers">
          <button
            type="button"
            className="os-button os-button-bad"
            onClick={() => computer.wipe()}
          >
            Erase it all
          </button>
          <button
            type="button"
            className="os-button"
            onClick={() => setAsking(false)}
          >
            Keep it
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="os-button"
          onClick={() => setAsking(true)}
        >
          Erase this laptop…
        </button>
      )}
    </div>
  );
};

export default SettingsProgram;
