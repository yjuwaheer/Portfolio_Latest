import { DESK, getLayout, PROJECT } from "./layout";
import TextFitter from "./TextFitter";

const at = (width: number, height: number) =>
  getLayout(width, height, new TextFitter());

test("a project keeps its shape, and the words get the rest of the width", () => {
  const { width, height, line } = at(1728, 878).place("Tracker App");
  expect(width / height).toBeCloseTo(DESK);
  expect(width).toBeLessThan(1728 - 120 - PROJECT.words - PROJECT.across);
  expect(line).toBeGreaterThan(25);
});

test("the words keep their least width, and their size, on a smaller screen", () => {
  const { width, line } = at(1360, 820).place("Tracker App");
  expect(width).toBe(1360 - 120 - PROJECT.words - PROJECT.across);
  expect(line).toBeUndefined();
});
