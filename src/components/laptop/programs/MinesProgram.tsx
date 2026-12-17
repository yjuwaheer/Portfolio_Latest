import React, { useEffect, useState } from "react";
// Components
import Icon from "../Icon";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { ACROSS, Cell, MINES, newGame } from "../../../lib/laptop/mines";

// The color of each number, from 1 up.
const NUMBERS = [
  "#1F4FD8",
  "#1F7A3D",
  "#C22B1C",
  "#5B3CC4",
  "#8A3A12",
  "#0E7268",
  "#17151F",
  "#17151F",
];

const STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -ACROSS,
  ArrowDown: ACROSS,
};

const sayOf = ({ open, mine, near, flag }: Cell) => {
  if (!open) return flag ? "flag" : "covered";
  if (mine) return "mine";
  return near ? `${near} near` : "clear";
};

const MinesProgram = () => {
  const { computer, state, wide } = useScreen();
  const { cells, state: stage, since, seconds, flagging } = state.mines;
  const { best } = state;
  const left = MINES - cells.filter(({ flag }) => flag).length;

  // The clock only ticks while you play.
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (stage !== "playing") return;
    setNow(Date.now());
    const clock = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(clock);
  }, [stage]);
  const time =
    stage === "playing"
      ? Math.max(0, Math.floor((now - since) / 1000))
      : seconds;

  const say = () => {
    if (stage === "won") return `You cleared it in ${seconds} seconds.`;
    if (stage === "lost") return "That was a mine.";
    if (best !== undefined) return `Best time: ${best} seconds`;
    return wide
      ? "Right-click to put down a flag."
      : "Press Flag, then a square, to mark it.";
  };

  const inside = ({ open, mine, near, flag }: Cell) => {
    if (open) return mine ? <i className="os-mine" /> : near || "";
    return (
      flag && <Icon name="flag" size={17} thickness={2.4} fill="#E0402F" />
    );
  };

  return (
    <div className="os-column">
      <div className="os-bar">
        <button
          type="button"
          className="os-button"
          onClick={() => computer.put("mines", newGame())}
        >
          New game
        </button>
        <button
          type="button"
          className="os-button"
          aria-pressed={flagging}
          onClick={() => computer.put("mines", { flagging: !flagging })}
        >
          <Icon name="flag" size={16} thickness={2.4} />
          Flag
        </button>
        <span className="os-end os-mines-count" role="timer">
          {left} left, {time} s
        </span>
      </div>
      <div className="os-lawn">
        <div className="os-field" role="group" aria-label="Minefield">
          {cells.map((cell, index) => {
            const { open, mine, near } = cell;
            const row = Math.floor(index / ACROSS) + 1;
            const column = (index % ACROSS) + 1;
            return (
              <button
                key={index}
                type="button"
                className="os-cell"
                data-open={open && (mine ? "mine" : "clear")}
                data-first={index ? undefined : ""}
                tabIndex={index ? -1 : 0}
                aria-label={`Row ${row}, column ${column}, ${sayOf(cell)}`}
                style={open && near ? { color: NUMBERS[near - 1] } : undefined}
                onClick={() =>
                  flagging ? computer.mark(index) : computer.dig(index)
                }
                onContextMenu={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  computer.mark(index);
                }}
                onKeyDown={(event) => {
                  if (event.key === "f") computer.mark(index);
                  const step = STEPS[event.key];
                  if (!step) return;
                  event.preventDefault();
                  const { children } = event.currentTarget
                    .parentNode as HTMLElement;
                  (children[index + step] as HTMLElement)?.focus();
                }}
              >
                {inside(cell)}
              </button>
            );
          })}
        </div>
      </div>
      <p className="os-tip os-mines-tip" role="status">
        {say()}
      </p>
    </div>
  );
};

export default MinesProgram;
