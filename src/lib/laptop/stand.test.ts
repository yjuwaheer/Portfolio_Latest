import { SCREENS, SIDES } from "../../data/laptop";
import { skyAt, sunShareAt } from "./sky";
import { cornersOn, laidOn, standIn } from "./stand";

test.each([
  [1360, 820],
  [1920, 1080],
  [3440, 1440],
  [1024, 768],
  [820, 1180],
  [768, 1024],
])("at %s by %s the whole screen of the laptop fits", (width, height) => {
  const { wide, screen } = standIn(width, height);
  expect(wide).toBe(true);
  expect(screen.x).toBeGreaterThanOrEqual(0);
  expect(screen.y).toBeGreaterThanOrEqual(0);
  expect(screen.x + screen.width).toBeLessThanOrEqual(width);
  expect(screen.y + screen.height).toBeLessThanOrEqual(height);
});

test("phones get a screen of their own, also on their side", () => {
  expect(standIn(390, 844).wide).toBe(false);
  expect(standIn(844, 390).wide).toBe(false);
});

test("every side from which you see the screen has its corners", () => {
  expect(SCREENS).toHaveLength(SIDES);
  const hidden = SCREENS.map((corners, side) => (corners.length ? -1 : side));
  expect(hidden.filter((side) => side >= 0)).toEqual(
    Array.from({ length: 15 }, (_, index) => index + 11)
  );
});

test("the screen lands on the corners it is laid on", () => {
  const corners = cornersOn(3, 600, 550) as number[];
  const [, numbers] = laidOn(400, 250, corners).match(
    /matrix3d\((.*)\)/
  ) as string[];
  const m = numbers.split(",").map(Number);
  const spot = (x: number, y: number) => {
    const w = m[3] * x + m[7] * y + m[15];
    return [
      (m[0] * x + m[4] * y + m[12]) / w,
      (m[1] * x + m[5] * y + m[13]) / w,
    ];
  };
  const found = [
    ...spot(0, 0),
    ...spot(400, 0),
    ...spot(400, 250),
    ...spot(0, 250),
  ];
  found.forEach((value, index) => expect(value).toBeCloseTo(corners[index], 0));
});

// In St. John's it is three and a half hours earlier than these, or two and a half in summer.
test.each([
  ["2026-12-21T05:00:00Z", "night"],
  ["2026-12-21T11:20:00Z", "dawn"],
  ["2026-12-21T16:00:00Z", "day"],
  ["2026-12-21T19:45:00Z", "dusk"],
  ["2026-06-21T22:00:00Z", "day"],
  ["2026-06-21T23:30:00Z", "dusk"],
])("at %s it is %s", (time, sky) => {
  expect(skyAt(new Date(time))).toBe(sky);
});

test("the sun goes from one side to the other", () => {
  expect(sunShareAt(new Date("2026-12-21T12:00:00Z"))).toBeLessThan(-0.5);
  expect(sunShareAt(new Date("2026-12-21T19:00:00Z"))).toBeGreaterThan(0.5);
});
