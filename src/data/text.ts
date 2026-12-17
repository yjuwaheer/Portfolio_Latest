import { ARCHIVED, CURRENT, Project } from "./projects";

// Some words, or a link.
export type Part = string | { text: string; href: string };

export interface Chapter {
  id: string;
  heading?: string;
  parts: Part[];
  // The closing word, which the window to the next page follows.
  last: Part;
  next: string;
}

export const STORY: Chapter[] = [
  {
    id: "story1",
    heading: "My brief story till now...",
    parts: [
      "Born and raised in Mauritius. For those wondering, it's in the Indian Ocean. If you ever get the chance, I highly recommend visiting. Completed high school back home. Afterwards moved to NL, Canada to pursue a B.Sc. at ",
    ],
    last: { text: "MUN", href: "https://mun.ca/" },
    next: "story2",
  },
  {
    id: "story2",
    parts: [
      "I graduated in 2023 with a major in Computer Science and a minor in Mathematics. I have always been fascinated by computers, especially the internet. I really love building websites and bringing ideas to ",
    ],
    last: "life",
    next: "story3",
  },
  {
    id: "story3",
    parts: [
      "In terms of jobs, the first place I ever worked was in a paint brush factory back home. Here in Canada, I have worked for ",
      { text: "Memorial University", href: "https://www.mun.ca/" },
      ", ",
      { text: "Walmart", href: "https://www.walmart.ca/en" },
      ", ",
      { text: "Align HCM", href: "https://alignhcm.com/" },
      ", and ",
      { text: "Canadian Blood Services", href: "https://www.blood.ca/en" },
      ". All my jobs have taught me something useful and I am thankful for all the ",
    ],
    last: "experiences",
    next: "dad",
  },
];

export const findChapter = (id: string) =>
  STORY.find((chapter) => chapter.id === id);

const plain = (part: Part) => (typeof part === "string" ? part : part.text);

const NUMBERS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];
const YEARS = ARCHIVED.map((project) => project.year);
const FIRST = Math.min(...YEARS);
const LAST = Math.max(...YEARS);

export const ARCHIVE = {
  title: `Archive, ${FIRST} to ${LAST}`,
  line: `${
    NUMBERS[ARCHIVED.length] || ARCHIVED.length
  } older projects, from ${FIRST} ${LAST - FIRST > 1 ? "to" : "and"} ${LAST}`,
};

const listed = (projects: Project[]) =>
  projects.map((project) => project.name.replace(/ /g, "~") + "●").join(" ");

/**
 * The big texts as they are measured to fill a page. ● stands for a window, and
 * ~ for a space that must not break.
 */
export const MEASURED = {
  hello:
    "Hello, I'm Yudish, a software developer, based in St●~John's, Newfoundland, Canada●",
  projects: listed(CURRENT),
  archive: listed(ARCHIVED),
  passionate: "Passionate at crafting websites●",
  story: STORY.map(
    (chapter) => [...chapter.parts, chapter.last].map(plain).join("") + "●"
  ),
  dad: "Everything that I am today is because of my Dad. I am very grateful for his constant support●",
};
