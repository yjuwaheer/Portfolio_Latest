import { ARCHIVED, findProject } from "./projects";

// What a window shows before you go through it: a picture or an icon.
export interface WindowLook {
  // Drawn on a 24 by 24 grid.
  icon?: string;
  picture?: { image: string; size: string; position: string };
  // Painted behind the icon, in place of the page's own colour.
  backdrop?: string;
}

const STAR =
  "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z";

// A stripe in the colour of every project in the archive.
const STRIPES = ARCHIVED.map(
  ({ color }, index) => `${color} 0 ${((index + 1) * 100) / ARCHIVED.length}%`
);

// The colour and window of every page that is not a project. Projects carry their own.
const PAGES: Record<string, WindowLook & { color: string }> = {
  home: {
    color: "#FFFFFF",
    picture: {
      image: "/images/laptop.webp",
      size: "108% auto",
      position: "50% 50%",
    },
  },
  projects: {
    color: "#FFFFFF",
    icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 13.5v7M13.5 17h7",
    backdrop:
      "conic-gradient(#8CCAFF 25%, #FEC647 0 50%, #FEAACA 0 75%, #C0EA10 0)",
  },
  archive: {
    color: "#DAD9E3",
    backdrop: `linear-gradient(${STRIPES.join()})`,
  },
  about: {
    color: "#FFE14D",
    picture: {
      image: "/images/avatar.webp",
      size: "86% auto",
      position: "50% 46%",
    },
  },
  resume: {
    color: "#FFB67D",
    icon: "M6 2.5h8.5L19 7v14.5H6zM14 3v4.5h4.5M9.5 12.5h6M9.5 16.5h6",
  },
  story1: {
    color: "#8ADDFF",
    icon: "M12 21q1-7-.5-11.5M11.5 9.5C9 6 5.5 6 3.5 8.5M11.5 9.5C10 5 12 3 15 2.5M11.5 9.5C14 6.5 18 6.5 20.5 9.5M4 21h16",
  },
  story2: {
    color: "#7BEFA6",
    icon: "M1 9l11-5 11 5-11 5zM6 12v5q6 4 12 0v-5M22 10v6",
  },
  story3: {
    color: "#FFB67D",
    icon: "M3 8h18v12H3zM8.5 8V4.5h7V8M3 13h18",
  },
  dad: {
    color: "#FEB5E5",
    icon: "M12 20C5 15 3 11.5 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6.5-9 11.5z",
  },
  more: {
    color: "#D8B8FF",
    icon: "M3 21l1.5-5L16 4.5 19.5 8 8 19.5zM13 21h8",
  },
  lost: { color: "#FFE14D" },
};

export const colorOf = (id: string): string =>
  (findProject(id) || PAGES[id]).color;

export const lookOf = (id: string): WindowLook => {
  const project = findProject(id);
  return project ? project.look || { icon: STAR } : PAGES[id];
};
