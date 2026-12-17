import React, { useEffect, useRef } from "react";
// Components
import LaptopScreen from "../laptop/LaptopScreen";
// Context
import { useLaptop } from "../../contexts/LaptopContext";
import { useMemory } from "../../contexts/MemoryContext";
import { useSite } from "../../contexts/SiteContext";
// Data
import {
  ALL_SIDES,
  AT_REST,
  FROM_THE_FRONT,
  RESTING_SIDE,
  SIDES,
  sideInSheet,
} from "../../data/laptop";
// Lib
import { cornersOn, laidOn, smallScreenOf } from "../../lib/laptop/stand";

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

// The laptop on the home page. Drag it to turn it around, and press it to use it.
const Laptop = () => {
  const { layout, shut } = useSite();
  const { computer, stand, away, open } = useLaptop();
  const { wide, laptop } = layout;
  const { width, height, right, bottom } = laptop;
  const [side, setSide] = useMemory("laptop", RESTING_SIDE);
  const [loaded, setLoaded] = useMemory("laptop sides", false);
  const grip = useRef<Grip | null>(null);
  // It was held to do something other than press it.
  const moved = useRef(false);
  const turned = loaded && side !== RESTING_SIDE;

  // Until every side has arrived, the laptop stays as it is.
  useEffect(() => {
    if (loaded) return;
    const image = new Image();
    image.onload = () => {
      setLoaded(() => true);
      new Image().src = FROM_THE_FRONT;
    };
    image.src = ALL_SIDES;
    return () => {
      image.onload = null;
    };
  }, [loaded, setLoaded]);

  const release = () => {
    grip.current = null;
  };

  const screen = smallScreenOf(stand);
  const corners = cornersOn(turned ? side : RESTING_SIDE, width, height);

  return (
    <div
      className="laptop relative mx-auto flex-none wide:absolute"
      style={wide ? { width, height, right, bottom } : { width, height }}
    >
      <button
        type="button"
        aria-label="The laptop. Press it to use it. Drag it, or use the arrow keys, to turn it around"
        className="absolute inset-0 cursor-pointer touch-pan-y active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          moved.current = false;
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
            moved.current = true;
            // Up or down is for the page: it scrolls, or Site.tsx takes over.
            if (Math.abs(y) > Math.abs(x)) return release();
            held.turning = true;
          }
          event.stopPropagation();
          const next = turn(held.side, Math.round(x / PIXELS_PER_SIDE));
          if (next !== held.side) moved.current = true;
          setSide(() => next);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onClick={(event) => {
          // A press on a key of the keyboard counts as zero.
          if (event.detail && moved.current) return;
          shut();
          open();
        }}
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
            ...sideInSheet(side),
          }}
        />
      </button>
      {/* What is on its screen. It lies on the button, and lets every press through. */}
      {!away && corners && (
        <div
          aria-hidden="true"
          inert=""
          className="laptop-screen pointer-events-none"
          style={{
            width: screen.width,
            height: screen.height,
            borderRadius: screen.radius,
            transform: laidOn(screen.width, screen.height, corners),
          }}
        >
          <LaptopScreen
            computer={computer}
            wide
            width={screen.width}
            height={screen.height}
            small
          />
        </div>
      )}
    </div>
  );
};

export default Laptop;
