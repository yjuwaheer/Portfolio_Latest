import React, { useRef } from "react";
// Context
import { useMemory } from "../../contexts/MemoryContext";

type Point = [number, number];
type Line = Point[];

const PEN = {
  fill: "none",
  stroke: "#111111",
  strokeWidth: 4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const NO_LINES: Line[] = [];

const pathOf = (lines: Line[]) =>
  lines
    .map((line) => {
      const path = "M" + line.map((point) => point.join(" ")).join("L");
      // A single tap still leaves a dot.
      return line.length === 1 ? path + "l.1 0" : path;
    })
    .join("");

const save = (path: string, width: number, height: number) => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
    `fill="none" stroke="${PEN.stroke}" stroke-width="${PEN.strokeWidth}" ` +
    `stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const link = document.createElement("a");
  link.download = "whiteboard.svg";
  link.href = "data:image/svg+xml," + encodeURIComponent(svg);
  link.click();
};

const Whiteboard = () => {
  const [lines, setLines] = useMemory("whiteboard", NO_LINES);
  const board = useRef<HTMLDivElement>(null);
  const drawing = useRef(false);

  /** Where on the board the pointer is, inside its border. */
  const pointAt = (event: React.PointerEvent): Point => {
    const { left, top } = (
      board.current as HTMLDivElement
    ).getBoundingClientRect();
    const { clientLeft, clientTop } = board.current as HTMLDivElement;
    return [
      Math.round(event.clientX - left - clientLeft),
      Math.round(event.clientY - top - clientTop),
    ];
  };

  const stop = () => {
    drawing.current = false;
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-[1_1_0] flex-col gap-[10px]">
      <div
        ref={board}
        role="img"
        aria-label="Whiteboard. Draw here"
        data-own-touch
        className="min-h-0 flex-1 cursor-crosshair touch-none overflow-hidden rounded-[22px] border-4 border-ink bg-white bg-[linear-gradient(#E3E6EC_1px,transparent_1px),linear-gradient(90deg,#E3E6EC_1px,transparent_1px)] bg-[length:28px_28px]"
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          drawing.current = true;
          const point = pointAt(event);
          setLines((now) => [...now, [point]]);
        }}
        onPointerMove={(event) => {
          if (!drawing.current) return;
          const point = pointAt(event);
          setLines((now) => [
            ...now.slice(0, -1),
            [...now[now.length - 1], point],
          ]);
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        <svg aria-hidden="true" className="h-full w-full" {...PEN}>
          <path d={pathOf(lines)} />
        </svg>
      </div>
      <div className="flex justify-center gap-[4px]">
        <button
          type="button"
          className="pill"
          onClick={() => setLines(() => [])}
        >
          Clear
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => {
            const { clientWidth, clientHeight } =
              board.current as HTMLDivElement;
            save(pathOf(lines), clientWidth, clientHeight);
          }}
        >
          Save as SVG
        </button>
      </div>
    </div>
  );
};

export default Whiteboard;
