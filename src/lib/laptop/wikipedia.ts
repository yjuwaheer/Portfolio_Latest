import { titleIn } from "./web";

export interface Article {
  title: string;
  html: string;
}

const SITE = "https://en.wikipedia.org";

// Articles are put together away from the page, so that nothing loads too soon.
const desk = document.implementation.createHTMLDocument("");

const ask = async (question: Record<string, string>) => {
  const query = new URLSearchParams({
    format: "json",
    formatversion: "2",
    // Lets another website read the answer.
    origin: "*",
    ...question,
  });
  const answer = await fetch(`${SITE}/w/api.php?${query}`);
  if (!answer.ok) throw new Error(`Wikipedia said ${answer.status}`);
  return answer.json();
};

// The title of the article that fits these words best.
export const findArticle = async (
  words: string
): Promise<string | undefined> => {
  const { query } = await ask({
    action: "query",
    list: "search",
    srsearch: words,
    srlimit: "1",
  });
  return query?.search?.[0]?.title;
};

// What an article is made of. Anything else goes, and only its words stay.
const KEPT = new Set(
  "a b blockquote br code dd div dl dt em figcaption figure h2 h3 h4 hr i img li ol p pre q s small span strong sub sup u ul".split(
    " "
  )
);

// What is left out of it altogether, as there is no room or no use for it here.
const LEFT_OUT = [
  "audio, button, embed, form, iframe, input, link, math, meta, noscript",
  "object, script, select, style, svg, table, textarea, video",
  ".ambox, .gallery, .hatnote, .metadata, .mw-editsection, .mw-empty-elt",
  ".mw-ext-phonos, .navbox, .noprint, .reference, .reflist, .refbegin",
  ".shortdescription, .side-box, .sistersitebox, .thumb.tmulti, #toc, .toc",
].join(", ");

// Chapters that only make sense on Wikipedia itself.
const LAST_CHAPTERS = [
  "bibliography",
  "citations",
  "external links",
  "further reading",
  "notes",
  "references",
  "see also",
  "sources",
];

const pictureFrom = (image: Element): HTMLImageElement | undefined => {
  const source = new URL(image.getAttribute("src") || "", SITE);
  if (!/(^|\.)wikimedia\.org$/.test(source.hostname)) return undefined;
  const picture = desk.createElement("img");
  picture.src = `https://${source.host}${source.pathname}${source.search}`;
  picture.alt = image.getAttribute("alt") || "";
  picture.loading = "lazy";
  ["width", "height"].forEach((side) => {
    const size = Number(image.getAttribute(side));
    if (size) picture.setAttribute(side, String(size));
  });
  // Formulas are pictures as well, as high as the line they are in.
  const { width, height, verticalAlign } = (image as HTMLElement).style;
  Object.assign(picture.style, { width, height, verticalAlign });
  return picture;
};

// A copy of an element with only the parts we know.
const copyOf = (node: Node): Node | undefined => {
  if (node.nodeType === Node.TEXT_NODE) {
    return desk.createTextNode(node.textContent || "");
  }
  if (!(node instanceof Element)) return undefined;
  const tag = node.tagName.toLowerCase();
  if (tag === "img") return pictureFrom(node);

  const copy = KEPT.has(tag)
    ? desk.createElement(tag)
    : desk.createDocumentFragment();
  node.childNodes.forEach((child) => {
    const inside = copyOf(child);
    if (inside) copy.appendChild(inside);
  });
  if (tag === "a") linkUp(node, copy as HTMLAnchorElement);
  return copy;
};

// Articles open in the same window, and everything else in a new tab.
const linkUp = (from: Element, link: HTMLAnchorElement) => {
  const target = from.getAttribute("href") || "";
  if (!target || target.startsWith("#")) return;
  const { protocol, hostname, pathname, href } = new URL(target, SITE);
  if (!/^https?:$/.test(protocol)) return;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const title = hostname === new URL(SITE).hostname && titleIn(pathname);
  // Pages such as File:Cabot_Tower.jpg are not articles.
  if (title && !/^[A-Z][a-z_ ]+:\S/.test(title)) link.dataset.article = title;
};

const isLastChapter = (heading: Element) =>
  LAST_CHAPTERS.includes((heading.textContent || "").trim().toLowerCase());

/**
 * An article as this laptop shows it. Nothing from elsewhere goes on the page as
 * it came: it is built again out of plain text, pictures and links.
 */
export const tidy = (html: string): string => {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  body.querySelectorAll(LEFT_OUT).forEach((element) => element.remove());

  const page = desk.createElement("div");
  const all = body.querySelector(".mw-parser-output") || body;
  let kept = true;
  all.childNodes.forEach((child) => {
    const heading =
      child instanceof Element &&
      (child.matches("h2") ? child : child.querySelector("h2"));
    if (heading) kept = !isLastChapter(heading);
    const copy = kept && copyOf(child);
    if (copy) page.appendChild(copy);
  });
  return page.innerHTML;
};

const load = async (title: string): Promise<Article | undefined> => {
  const { parse } = await ask({
    action: "parse",
    page: title,
    prop: "text",
    redirects: "1",
    disableeditsection: "1",
    disabletoc: "1",
  });
  return parse && { title: parse.title, html: tidy(parse.text) };
};

// What you have read before comes up at once.
const read = new Map<string, Promise<Article | undefined>>();

export const readArticle = (title: string) => {
  const known = read.get(title);
  if (known) return known;
  const article = load(title);
  read.set(title, article);
  // It may work the next time.
  article.catch(() => read.delete(title));
  return article;
};

export const linkTo = (title: string) =>
  `${SITE}/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
