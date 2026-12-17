import { addressOf, BOOKMARKS, pageFor } from "./web";
import { tidy } from "./wikipedia";

test.each([
  ["", undefined],
  ["cats", { kind: "search", words: "cats" }],
  ["what is 3.14", { kind: "search", words: "what is 3.14" }],
  // eslint-disable-next-line no-script-url
  ["javascript:alert(1)", { kind: "search", words: "javascript:alert(1)" }],
  [
    "en.wikipedia.org/wiki/Signal_Hill",
    { kind: "article", title: "Signal Hill" },
  ],
  ["XKCD.com", { kind: "site", url: "https://xkcd.com/" }],
  [
    "http://www.gutenberg.org/ebooks/11",
    { kind: "site", url: "https://www.gutenberg.org/ebooks/11" },
  ],
  ["github.com", { kind: "outside", url: "https://github.com/" }],
  ["notxkcd.com", { kind: "outside", url: "https://notxkcd.com/" }],
])("%s leads to the right page", (typed, page) => {
  expect(pageFor(typed)).toEqual(page);
});

test("the address of a bookmark leads back to it", () => {
  BOOKMARKS.forEach(({ page }) =>
    expect(pageFor(addressOf(page))).toEqual(page)
  );
});

describe("an article", () => {
  test("keeps its words, pictures and links", () => {
    const page = document.createElement("div");
    page.innerHTML = tidy(`<div class="mw-parser-output">
      <p>The <b>hill</b> is in <a href="/wiki/St._John%27s">St. John's</a>.<sup class="reference">1</sup></p>
      <figure><a href="/wiki/File:Tower.jpg"><img src="//upload.wikimedia.org/tower.jpg" width="220" alt="A tower"></a></figure>
      <div class="mw-heading"><h2>References</h2></div><p>Gone</p></div>`);
    expect(page).toHaveTextContent("The hill is in St. John's.");
    expect(page).not.toHaveTextContent(/1|Gone|References/);
    const [town, file] = Array.from(page.querySelectorAll("a"));
    expect(town.dataset.article).toBe("St. John's");
    expect(file.dataset.article).toBeUndefined();
    expect(file.target).toBe("_blank");
    expect(page.querySelector("img")?.src).toBe(
      "https://upload.wikimedia.org/tower.jpg"
    );
  });

  test("brings nothing along that could do something", () => {
    const html = tidy(`<p onclick="steal()" style="position:fixed">Hi
      <script>steal()</script><svg onload="steal()"></svg>
      <a href="javascript:steal()">link</a>
      <img src="https://example.com/track.gif" onerror="steal()">
      <iframe src="https://example.com"></iframe></p>`);
    expect(html).not.toMatch(/steal|example|fixed|script/);
    expect(html).toContain("link");
  });
});
