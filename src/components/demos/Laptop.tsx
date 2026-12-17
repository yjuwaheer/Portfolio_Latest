import React, { useEffect, useRef } from "react";
// Context
import { useMemory } from "../../contexts/MemoryContext";
import { useSite } from "../../contexts/SiteContext";

// The laptop at rest, as one large, sharp picture.
const AT_REST = "/images/laptop.webp";
// The same laptop from 36 sides, in six rows of six, for while it turns.
const ALL_SIDES = "/images/laptop-sides.webp";
const SIDES = 36;
const PER_ROW = 6;
const RESTING_SIDE = 3;
const PIXELS_PER_SIDE = 13;

// How far a finger goes before it is clear which way it is heading.
const UNDECIDED = 12;

const turn = (side: number, by: number) =>
  (((side + by) % SIDES) + SIDES) % SIDES;

interface Grip {
  x: number;
  y: number;
  side: number;
  turning: boolean;
}

const Laptop = () => {
  const { wide, laptop } = useSite().layout;
  const { width, height, right, bottom } = laptop;
  const [side, setSide] = useMemory("laptop", RESTING_SIDE);
  const [loaded, setLoaded] = useMemory("laptop sides", false);
  const grip = useRef<Grip | null>(null);
  const turned = loaded && side !== RESTING_SIDE;

  // Until every side has arrived, the laptop stays as it is.
  useEffect(() => {
    if (loaded) return;
    const image = new Image();
    image.onload = () => setLoaded(() => true);
    image.src = ALL_SIDES;
    return () => {
      image.onload = null;
    };
  }, [loaded, setLoaded]);

  const release = () => {
    grip.current = null;
  };

  return (
    <button
      type="button"
      aria-label="A laptop. Drag it, or use the arrow keys, to turn it around"
      className="laptop relative mx-auto flex-none cursor-grab touch-pan-y active:cursor-grabbing wide:absolute"
      style={wide ? { width, height, right, bottom } : { width, height }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        grip.current = {
          x: event.clientX,
          y: event.clientY,
          side,
          turning: event.pointerType !== "touch",
        };
      }}
      onPointerMove={(event) => {
        const held = grip.current;
        if (!held) return;
        const x = event.clientX - held.x;
        const y = event.clientY - held.y;
        if (!held.turning) {
          if (Math.max(Math.abs(x), Math.abs(y)) < UNDECIDED) return;
          // Up or down is for the page: it scrolls, or Site.tsx takes over.
          if (Math.abs(y) > Math.abs(x)) return release();
          held.turning = true;
        }
        event.stopPropagation();
        setSide(() => turn(held.side, Math.round(x / PIXELS_PER_SIDE)));
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") setSide((now) => turn(now, -1));
        if (event.key === "ArrowRight") setSide((now) => turn(now, 1));
      }}
    >
      <span
        className={`absolute inset-0 bg-[length:100%_100%] ${
          turned ? "invisible" : ""
        }`}
        style={{ backgroundImage: `url(${AT_REST})` }}
      />
      <span
        className={`absolute inset-0 ${turned ? "" : "invisible"}`}
        style={{
          backgroundImage: `url(${ALL_SIDES})`,
          backgroundSize: `${PER_ROW * 100}% ${PER_ROW * 100}%`,
          backgroundPosition: `${(side % PER_ROW) * 20}% ${
            Math.floor(side / PER_ROW) * 20
          }%`,
        }}
      />
    </button>
  );
};

export default Laptop;
