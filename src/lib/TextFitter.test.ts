import TextFitter from "./TextFitter";

// Every letter is half as wide as the type is tall: 50px at the 100px it is measured at.
beforeEach(() => {
  jest
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      return { width: (this.textContent || "").length * 50 } as DOMRect;
    });
});

afterEach(() => jest.restoreAllMocks());

test("a text grows until it fills the height", () => {
  // "aaaa aaaa" is 4.5 wide at size 1, so at 40 it still fits 200 on one line.
  expect(new TextFitter().fit("aaaa aaaa", 200, 45, 1, 200)).toBe(44);
  expect(new TextFitter().fit("aaaa aaaa", 200, 200, 1, 200)).toBe(99.5);
});

test("lines stop short of a gap, and the text gets smaller for it", () => {
  const fitter = new TextFitter();
  const sizeAround = (gaps: { width: number; height: number }[]) =>
    fitter.fitAround("aaaa aaaa", 200, 100, 1, 200, gaps);

  expect(sizeAround([])).toBe(50);
  // Beside the gap there is no room for a word, so both go on the line below.
  expect(sizeAround([{ width: 180, height: 30 }])).toBe(44);
  // A gap with no width is only there to push the next one down.
  expect(sizeAround([{ width: 0, height: 100 }])).toBe(50);
});
