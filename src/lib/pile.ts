import { PROJECTS } from "../data/projects";
import Heap, { Ball, Point } from "./Heap";
import { Layout } from "./layout";

/**
 * Every page of the site, in the order their windows fall, and how large each
 * one is next to the others.
 */
const WINDOWS: Record<string, number> = {
  tracker: 1,
  story1: 0.84,
  estateflow: 1.1,
  calculator: 0.9,
  projects: 1.34,
  murmur: 1.16,
  story2: 0.8,
  trading: 0.94,
  "inner-weather": 1.18,
  whiteboard: 0.88,
  "petit-pas": 1.2,
  dad: 0.86,
  "where-ya-to": 1.2,
  todo: 0.82,
  about: 1.34,
  design: 0.98,
  "network-map": 1.16,
  story3: 0.8,
  recipe: 1.02,
  cascade: 1.2,
  forum: 0.86,
  archive: 1.1,
  more: 0.82,
  "mad-wizard": 0.98,
  home: 1.62,
};

// A project that is not in there yet falls last of all.
export const FALLING: { id: string; size: number }[] = [
  ...Object.entries(WINDOWS).map(([id, size]) => ({ id, size })),
  ...PROJECTS.filter(({ id }) => !(id in WINDOWS)).map(({ id }) => ({
    id,
    size: 1.1,
  })),
];
// What they would all cover together, if a size of 1 were one pixel.
const COVER =
  Math.PI * FALLING.reduce((sum, { size }) => sum + size * size, 0);

// The outline of a 4 in the display type, next to its size, from the foot up.
const FOUR: Point[] = [
  [0.008, 0],
  [0.008, 0.273],
  [0.048, 0.349],
  [0.088, 0.445],
  [0.128, 0.575],
  [0.148, 0.661],
  [0.386, 0.661],
  [0.386, 0.24],
  [0.441, 0.24],
  [0.441, 0.14],
];
// And that of 404, where the digits touch.
const DIGITS: Point[] = [
  ...FOUR,
  [0.442, 0.365],
  [0.462, 0.534],
  [0.482, 0.587],
  [0.502, 0.618],
  [0.542, 0.652],
  [0.582, 0.667],
  [0.636, 0.673],
  [0.702, 0.664],
  [0.742, 0.645],
  [0.782, 0.604],
  [0.802, 0.565],
  [0.822, 0.49],
  [0.832, 0.4],
  ...FOUR.slice(1).map(([x, y]): Point => [x + 0.83, y]),
  [1.216, 0.14],
  [1.216, 0],
];
// How far the digits reach, next to their size.
const DIGITS_WIDTH = 1.271;
const DIGITS_HEIGHT = 0.661;

// How far to the right and down the words go, which no window lands on. One that is
// thrown goes over them.
// The narrower a phone, the more lines they take.
export const wordsOn = ({ wide, width, side }: Layout): Point => {
  if (wide) return [side + 612, 256];
  if (width >= 440) return [side + 410, 272];
  return [width, width >= 390 ? 318 : 354];
};

export interface Pile {
  width: number;
  // The floor that everything stands on. On a phone it can be below the screen.
  height: number;
  // The size of the digits, and where they start.
  digits: number;
  left: number;
  // The windows, in the order of FALLING, where they have come to rest.
  heap: Heap;
}

/**
 * Lets the windows fall against a 404 that stands on the floor. They lie beside
 * it, or on top of it on an upright screen, and are as large as there is room
 * for.
 */
export function getPile(layout: Layout): Pile {
  const { width, height, wide, side, across } = layout;
  const corner = wordsOn(layout);
  const beside = width > height * 1.05 && width >= 640;
  const upright = across / 1.265;
  // A phone scrolls, so there the floor can be as far down as it has to be.
  const floor = wide
    ? height
    : Math.max(
        height,
        beside
          ? 600
          : Math.max(760, corner[1] + DIGITS_HEIGHT * upright + 205)
      );
  const page = floor - (wide ? 146 : 112);
  const digits = beside
    ? Math.min(
        page * 0.8,
        across * 0.47,
        (floor - 250 - page * 0.28) / DIGITS_HEIGHT
      )
    : upright;
  const left = side - 0.008 * digits;
  const from = beside ? left + DIGITS_WIDTH * digits : 0;

  const room = beside
    ? (width - from) * DIGITS_HEIGHT * digits * 1.12
    : width * (floor - corner[1] - DIGITS_HEIGHT * digits) * 0.66;
  const box = {
    width,
    height: floor,
    solid: DIGITS.map(([x, y]): Point => [left + x * digits, floor - y * digits]),
    from,
  };

  const least = wide ? 30 : 24;
  const fall = (unit: number) => {
    const heap = new Heap(
      box,
      FALLING.map(({ size }) => Math.max(least, size * unit))
    );
    heap.settle();
    return heap;
  };

  const isOverWords = ({ x, y, radius }: Ball) =>
    Math.hypot(Math.max(0, x - corner[0]), Math.max(0, y - corner[1])) < radius;

  // A little smaller, for as long as one of them lies over the words.
  let unit = Math.min(Math.sqrt(room / COVER), page * 0.105);
  let heap = fall(unit);
  while (unit > 18 && heap.balls.some(isOverWords)) {
    unit *= 0.92;
    heap = fall(unit);
  }

  return { width, height: floor, digits, left, heap };
}
