import React, { useRef, useState } from "react";
// Components
import Icon, { IconName } from "../Icon";
import Painting from "../Painting";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { Tool } from "../../../lib/laptop/Computer";
import { Point, Stroke } from "../../../lib/laptop/files";
import { px } from "../../../lib/laptop/numbers";

const TOOLS: [Tool, string, IconName][] = [
  ["brush", "Brush", "brush"],
  ["line", "Line", "line"],
  ["box", "Box", "box"],
  ["oval", "Oval", "oval"],
  ["eraser", "Eraser", "eraser"],
  ["paper", "Fill the paper", "bucket"],
];

const SIZES: [string, number][] = [
  ["Thin", 6],
  ["Medium", 14],
  ["Thick", 34],
];

const COLORS = [
  ["Ink", "#17151F"],
  ["Red", "#E0402F"],
  ["Orange", "#F07F3C"],
  ["Yellow", "#F6CE4E"],
  ["Green", "#3E9B5A"],
  ["Teal", "#2E9E94"],
  ["Blue", "#2D5BE3"],
  ["Purple", "#6F59C4"],
  ["Pink", "#F08BB0"],
  ["White", "#FFFFFF"],
];

// How far apart the points of a line are at least.
const STEP = 4;

const PaintProgram = () => {
  const { computer, state } = useScreen();
  const { open: id, tool, color, width } = state.paint;
  const painting = id ? state.fileTree[id] : undefined;
  // What you are drawing right now.
  const [line, setLine] = useState<Stroke | undefined>();
  const paper = useRef<HTMLDivElement>(null);

  if (!id || !painting) {
    return (
      <div className="os-nothing os-center">
        <p>No painting is open.</p>
        <button
          type="button"
          className="os-button"
          onClick={() => computer.newPainting()}
        >
          New painting
        </button>
      </div>
    );
  }

  const strokes = painting.strokes || [];
  const draw = (stroke: Stroke) =>
    computer.change(id, { strokes: [...strokes, stroke] });

  const pointAt = (event: React.PointerEvent): Point => {
    const box = (paper.current as HTMLElement).getBoundingClientRect();
    return [
      Math.round(((event.clientX - box.left) / box.width) * 1000),
      Math.round(((event.clientY - box.top) / box.height) * 640),
    ];
  };

  const begin = (event: React.PointerEvent) => {
    if (event.button || line) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (tool === "paper") return draw({ kind: "paper", color, points: [] });
    const points = [pointAt(event)];
    setLine(
      tool === "eraser"
        ? { kind: "brush", color: "paper", width: width * 2, points }
        : { kind: tool, color, width, points }
    );
  };

  const go = (event: React.PointerEvent) => {
    if (!line) return;
    const point = pointAt(event);
    setLine((now) => {
      if (!now) return now;
      const [x, y] = now.points[now.points.length - 1];
      if (Math.hypot(x - point[0], y - point[1]) < STEP) return now;
      const before = now.kind === "brush" ? now.points : now.points.slice(0, 1);
      return { ...now, points: [...before, point] };
    });
  };

  const end = () => {
    if (line) draw(line);
    setLine(undefined);
  };

  return (
    <div className="os-column">
      <div className="os-bar os-paint-bar">
        <span className="os-set" role="group" aria-label="Tools">
          {TOOLS.map(([kind, name, icon]) => (
            <button
              key={kind}
              type="button"
              className="os-square"
              aria-label={name}
              title={name}
              aria-pressed={tool === kind}
              onClick={() => computer.put("paint", { tool: kind })}
            >
              <Icon name={icon} />
            </button>
          ))}
        </span>
        <span className="os-set" role="group" aria-label="Size">
          {SIZES.map(([name, size]) => (
            <button
              key={name}
              type="button"
              className="os-square"
              aria-label={name}
              aria-pressed={width === size}
              onClick={() => computer.put("paint", { width: size })}
            >
              <i
                className="os-dot"
                style={{
                  width: px(5 + size / 2.4),
                  height: px(5 + size / 2.4),
                }}
              />
            </button>
          ))}
        </span>
        <span className="os-set os-end">
          <button
            type="button"
            className="os-square"
            aria-label="Undo"
            title="Undo"
            disabled={!strokes.length}
            onClick={() =>
              computer.change(id, { strokes: strokes.slice(0, -1) })
            }
          >
            <Icon name="undo" />
          </button>
          <button
            type="button"
            className="os-button"
            onClick={() => draw({ kind: "clear", color: "paper", points: [] })}
          >
            Clear
          </button>
          <button
            type="button"
            className="os-button"
            aria-label="Use as wallpaper"
            title="Use as wallpaper"
            onClick={() => {
              computer.set({ wallpaper: id });
              computer.say(`“${painting.name}” is now the wallpaper.`);
            }}
          >
            Wallpaper
          </button>
        </span>
      </div>
      <div className="os-easel">
        <div
          ref={paper}
          className="os-paper"
          data-first=""
          tabIndex={-1}
          role="img"
          aria-label={painting.name}
          onPointerDown={begin}
          onPointerMove={go}
          onPointerUp={end}
          onPointerCancel={() => setLine(undefined)}
        >
          <Painting strokes={line ? [...strokes, line] : strokes} />
        </div>
      </div>
      <div className="os-colors" role="group" aria-label="Colours">
        {COLORS.map(([name, value]) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            title={name}
            aria-pressed={color === value}
            onClick={() =>
              computer.put("paint", {
                color: value,
                tool: tool === "eraser" ? "brush" : tool,
              })
            }
          >
            <i style={{ background: value }} />
          </button>
        ))}
      </div>
    </div>
  );
};

export default PaintProgram;
