import { DESK, getLayout, MOST_WIDTH, PROJECT } from "./layout";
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

test("a phone on its side is still a phone", () => {
  expect(at(932, 430).wide).toBe(false);
  expect(at(1024, 700).wide).toBe(true);
});

test("on a phone an app made for one fits the page, up to the size of a phone", () => {
  expect(at(360, 633).phone).toBe(360 - 40);
  expect(at(768, 1024).phone).toBe(430);
});

test("a page is at most twice as wide as it is high, and in the middle", () => {
  const { side, across, padding } = at(3440, 1300);
  expect(across + 120).toBe(1300 * MOST_WIDTH);
  expect(side).toBe((3440 - across) / 2);
  expect(padding).toBe(`78px ${side}px 68px`);
  expect(at(3440, 1300).phone).toBe(at(2600, 1300).phone);
});

test("a page fills a screen that is not that wide", () => {
  expect(at(1728, 875).side).toBe(60);
  expect(at(2560, 1300).side).toBe(60);
  expect(at(1000, 700).side).toBe(44);
  expect(at(844, 390).side).toBe(20);
});

test("screenshots stand beside a phone where there is room for them", () => {
  const fits = (width: number, height: number, screenshots: number) => {
    const { between, phone } = at(width, height);
    return between("Recipe App", phone, screenshots);
  };
  expect(fits(1728, 875, 5)).toBe(true);
  expect(fits(3440, 1300, 5)).toBe(true);
  expect(fits(1000, 800, 5)).toBe(false);
  // Four are in two columns, which need less room than three.
  expect(fits(1240, 820, 5)).toBe(false);
  expect(fits(1240, 820, 4)).toBe(true);
  // Too low for two rows of them.
  expect(fits(2560, 560, 5)).toBe(false);
  expect(fits(390, 844, 5)).toBe(false);
});

test("a phone takes half of an upright page at most, and keeps its shape", () => {
  const { across, phone, phoneAround, phoneHeight } = at(1080, 1920);
  expect(phone).toBe((across - PROJECT.across) / 2);
  expect(phoneAround(0.46)).toBe(phone);
  expect(phone / (phoneHeight(phone) as number)).toBeCloseTo(0.486);
  expect(phoneHeight(phone, 0.46)).toBeLessThan(1920 - 146);
});

test("a phone is as high as the page on any other screen", () => {
  [
    [1280, 720],
    [1280, 1024],
    [1728, 875],
    [3440, 1300],
  ].forEach(([width, height]) => {
    const { phone, phoneAround, phoneHeight } = at(width, height);
    expect(phoneHeight(phone)).toBeUndefined();
    expect(phoneHeight(phoneAround(0.46), 0.46)).toBeUndefined();
  });
});
