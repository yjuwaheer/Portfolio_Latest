import { EMPTY_SUM, press } from "./calculator";

const type = (keys: string) =>
  keys.split(" ").reduce(press, EMPTY_SUM).display;

test.each([
  ["1 2 + 3 =", "15"],
  ["2 + 3 x 4 =", "20"],
  [". 1 + . 2 =", "0.3"],
  ["5 + - 2 =", "3"],
  ["9 ± x 2 =", "-18"],
  ["7 + 8 C 1 =", "8"],
  ["7 + 8 AC", "0"],
  ["1 / 3 =", "0.333333333"],
  ["1 2 3 4 5 6 7 8 9 0", "123456789"],
  ["1 . 5 . 2", "1.52"],
  ["2 + 3 = 4", "4"],
  ["6 / 0 =", "Can't"],
  ["6 / 0 = 5 + 1 =", "6"],
])("%s shows %s", (keys, shown) => {
  expect(type(keys)).toBe(shown);
});
