import React from "react";
// Components
import Icon from "../Icon";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { INSTRUMENTS } from "../../../lib/laptop/Sound";

const COLORS = ["#F08BB0", "#46B8C4", "#F6CE4E", "#8F7BE8", "#7DB84A"];

const BeatsProgram = () => {
  const { computer, state, wide } = useScreen();
  const { playing, speed, rows } = state.beats;

  return (
    <div className="os-column">
      <div className="os-bar">
        <button
          type="button"
          className="os-button os-button-main"
          data-first=""
          onClick={() => computer.play()}
        >
          <Icon
            name={playing ? "stop" : "play"}
            size={16}
            fill="currentColor"
          />
          {playing ? "Stop" : "Play"}
        </button>
        <label className="os-slider">
          Speed
          <input
            type="range"
            min={60}
            max={168}
            step={4}
            value={speed}
            onChange={(event) =>
              computer.put("beats", { speed: Number(event.target.value) })
            }
          />
          <span>{speed}</span>
        </label>
        <button
          type="button"
          className="os-button os-end"
          onClick={() => computer.clearBeat()}
        >
          Clear
        </button>
      </div>
      <div className="os-pads">
        {INSTRUMENTS.map((name, row) => (
          <div key={name} role="group" aria-label={name}>
            <span>{name}</span>
            {rows[row].map((on, step) => (
              <button
                key={step}
                type="button"
                className="os-pad"
                data-step={step}
                aria-label={`${name} ${step + 1}`}
                aria-pressed={on}
                style={{ "--pad": COLORS[row] } as React.CSSProperties}
                onClick={() => computer.setStep(row, step)}
              />
            ))}
          </div>
        ))}
      </div>
      <p className="os-tip">
        {wide
          ? "Play along: the keys from A to L are notes."
          : "Tap a square, then press Play."}
      </p>
    </div>
  );
};

export default BeatsProgram;
