// What the laptop's browser shows.
export type WebPage =
  | { kind: "start" }
  // What you typed, until we know which article that is.
  | { kind: "search"; words: string }
  | { kind: "article"; title: string }
  // A website in the window itself.
  | { kind: "site"; url: string }
  // A website that only opens in a tab of its own.
  | { kind: "outside"; url: string };

interface Bookmark {
  name: string;
  about: string;
  // On its tile.
  letter: string;
  color: string;
  // What its address bar says.
  address: string;
  page: WebPage;
}

export const BOOKMARKS: Bookmark[] = [
  {
    name: "Wikipedia",
    about: "Look anything up",
    letter: "W",
    color: "#FFFFFF",
    address: "wikipedia.org/wiki/Signal_Hill",
    page: { kind: "article", title: "Signal Hill, St. John's" },
  },
  {
    name: "The old web",
    about: "Websites as they were in 1998",
    letter: "98",
    color: "#FFE9A8",
    address: "web.archive.org/1998/google.com",
    page: {
      kind: "site",
      url: "https://web.archive.org/web/19981202230410if_/http://www.google.com/",
    },
  },
  {
    name: "Map",
    about: "St. John’s, from above",
    letter: "M",
    color: "#CBE8B5",
    address: "openstreetmap.org",
    page: {
      kind: "site",
      url: "https://www.openstreetmap.org/export/embed.html?bbox=-52.755,47.545,-52.665,47.59&layer=mapnik",
    },
  },
  {
    name: "xkcd",
    about: "A comic about computers",
    letter: "x",
    color: "#D5E3FF",
    address: "xkcd.com",
    page: { kind: "site", url: "https://xkcd.com/" },
  },
];

/**
 * The websites that let another page show them. Most do not, and a page cannot
 * find out: the browser just leaves the window blank.
 */
const WELCOMING = [
  "archive.org",
  "example.com",
  "gutenberg.org",
  "lofi.cafe",
  "pointerpointer.com",
  "radio.garden",
  "theuselessweb.com",
  "xkcd.com",
];

const isFrom = (host: string, site: string) =>
  host === site || host.endsWith(`.${site}`);

const samePage = (a: WebPage, b: WebPage) =>
  JSON.stringify(a) === JSON.stringify(b);

const ADDRESS =
  /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(:\d+)?([/?#]\S*)?$/i;

// What something typed in the address bar leads to.
export const pageFor = (typed: string): WebPage | undefined => {
  const text = typed.trim();
  if (!text) return undefined;
  const known = BOOKMARKS.find(({ name, address }) =>
    [name, address].some((word) => word.toLowerCase() === text.toLowerCase())
  );
  if (known) return known.page;
  if (!ADDRESS.test(text)) return { kind: "search", words: text };

  const { href, hostname, pathname } = new URL(
    /^https?:/i.test(text) ? text : `https://${text}`
  );
  if (/^((www|en|en\.m)\.)?wikipedia\.org$/.test(hostname)) {
    const title = titleIn(pathname);
    if (title) return { kind: "article", title };
  }
  const url = href.replace(/^http:/, "https:");
  return {
    kind: WELCOMING.some((site) => isFrom(hostname, site)) ? "site" : "outside",
    url,
  };
};

// The article in an address such as /wiki/Signal_Hill.
export const titleIn = (path: string): string | undefined => {
  const [, title] = path.match(/^\/wiki\/([^?#]+)/) || [];
  try {
    return title && decodeURIComponent(title).replace(/_/g, " ");
  } catch {
    return undefined;
  }
};

// What the address bar says on a page.
export const addressOf = (page: WebPage): string => {
  const known = BOOKMARKS.find((bookmark) => samePage(bookmark.page, page));
  if (known) return known.address;
  if (page.kind === "start") return "";
  if (page.kind === "search") return page.words;
  if (page.kind === "article") {
    return `wikipedia.org/wiki/${page.title.replace(/ /g, "_")}`;
  }
  return page.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
};

export const hostOf = (url: string) =>
  new URL(url).hostname.replace(/^www\./, "");
