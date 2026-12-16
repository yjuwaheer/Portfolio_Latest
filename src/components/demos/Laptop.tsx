import React, { useRef } from "react";
// Context
import { useMemory } from "../../contexts/MemoryContext";
import { useSite } from "../../contexts/SiteContext";

/** laptop.webp holds the laptop from 36 sides, in six rows of six. */
const SIDES = 36;
const PER_ROW = 6;
const PIXELS_PER_SIDE = 13;

const turn = (side: number, by: number) =>
  (((side + by) % SIDES) + SIDES) % SIDES;

const Laptop = () => {
  const { laptop: width } = useSite().layout;
  const [side, setSide] = useMemory("laptop", 4);
  const grip = useRef<{ x: number; side: number } | null>(null);

  const release = () => {
    grip.current = null;
  };

  return (
    <button
      type="button"
      data-own-touch
      aria-label="A pixel laptop. Drag it, or use the arrow keys, to turn it around"
      className="laptop flex-none cursor-grab touch-none active:cursor-grabbing"
      style={{
        width,
        height: width * 0.75,
        backgroundImage: "url(/images/laptop.webp)",
        backgroundSize: `${PER_ROW * 100}% ${PER_ROW * 100}%`,
        backgroundPosition: `${(side % PER_ROW) * 20}% ${
          Math.floor(side / PER_ROW) * 20
        }%`,
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        grip.current = { x: event.clientX, side };
      }}
      onPointerMove={(event) => {
        if (!grip.current) return;
        const { x, side: start } = grip.current;
        const by = Math.round((event.clientX - x) / PIXELS_PER_SIDE);
        setSide(() => turn(start, by));
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") setSide((now) => turn(now, -1));
        if (event.key === "ArrowRight") setSide((now) => turn(now, 1));
      }}
    />
  );
};

export default Laptop;
