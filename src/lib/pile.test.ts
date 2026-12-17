import { PROJECTS } from "../data/projects";
import { getLayout } from "./layout";
import { FALLING, getPile, wordsOn } from "./pile";
import { pathOf } from "./routes";
import TextFitter from "./TextFitter";

const layoutAt = (width: number, height: number) =>
  getLayout(width, height, new TextFitter());
const at = (width: number, height: number) => getPile(layoutAt(width, height));

const SCREENS: [number, number][] = [
  [390, 844],
  [375, 667],
  [844, 390],
  [820, 1180],
  [1024, 1366],
  [960, 540],
  [1360, 820],
  [1728, 875],
  [3055, 1075],
];

test("every page has one window in the pile", () => {
  const ids = FALLING.map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
  PROJECTS.forEach(({ id }) => expect(ids).toContain(id));
  ["projects", "archive", "about", "story1", "dad", "more"].forEach((id) => {
    expect(ids).toContain(id);
    expect(pathOf(id)).not.toBe("/");
  });
  expect(ids).toContain("home");
});

test.each(SCREENS)("on %i by %i the windows land clear of the words", (w, h) => {
  const { heap, height, width } = at(w, h);
  const [right, bottom] = wordsOn(layoutAt(w, h));
  heap.balls.forEach((ball) => {
    const beside = Math.max(0, ball.x - right);
    const below = Math.max(0, ball.y - bottom);
    expect(Math.hypot(beside, below)).toBeGreaterThanOrEqual(ball.radius);
    expect(ball.x).toBeGreaterThan(ball.radius - 3);
    expect(ball.x).toBeLessThan(width - ball.radius + 3);
    expect(ball.y).toBeLessThan(height - ball.radius + 3);
  });
  heap.balls.forEach((a, index) =>
    heap.balls.slice(index + 1).forEach((b) => {
      const apart = Math.hypot(a.x - b.x, a.y - b.y);
      expect(apart).toBeGreaterThan(a.radius + b.radius - 3);
    })
  );
});

test("they end up in the same place, however fast the screen is", () => {
  const { heap } = at(1360, 820);
  const places = () => heap.balls.map(({ x, y }) => [x, y]);
  const landed = places();
  [1 / 60, 1 / 144, 0.1].forEach((frame) => {
    heap.lift();
    expect(heap.still).toBe(false);
    for (let i = 0; i < 3000 && !heap.still; i++) heap.advance(frame);
    expect(places()).toEqual(landed);
  });
});

test("a window that is thrown goes over the words, but not into the 404", () => {
  const { heap, height, digits } = at(1360, 820);
  const [ball] = heap.balls;
  for (let i = 0; i < 60; i++) {
    heap.hold(ball, 200, 150);
    heap.advance(1 / 60);
  }
  heap.drop();
  expect(ball.x).toBeCloseTo(200, 0);
  heap.advance(0.1);
  expect(ball.x).toBeCloseTo(200, 0);
  expect(ball.y).toBeGreaterThan(155);
  for (let i = 0; i < 60; i++) {
    heap.hold(ball, 200, height - digits * 0.3);
    heap.advance(1 / 60);
  }
  expect(ball.y).toBeLessThan(height - digits * 0.6);
});
