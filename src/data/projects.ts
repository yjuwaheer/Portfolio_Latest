import type { WindowLook } from "./windows";

export interface Project {
  /** Also the address: /projects/<id> */
  id: string;
  name: string;
  line: string;
  href: string;
  /** What the button says. */
  action: string;
  /** The colour of the project's page. Keep it light, the text on it is dark. */
  color: string;
  /** What you see in the project's window before going in. Leave it out for a star. */
  look?: WindowLook;
  /** Screenshots to flip through, as [name, image]. */
  screens?: [string, string][];
  /** Something to try out, in place of screenshots. */
  demo?: "calculator" | "whiteboard";
  academic?: boolean;
  /** Also list it on the home page. */
  featured?: boolean;
}

/** Shows the top of a phone screenshot. */
const phone = (image: string): WindowLook => ({
  picture: { image, size: "104% auto", position: "50% 24%" },
});

/**
 * Every project on the site, in order. To add one, add an entry here: its
 * window, page, address and place in the list all follow from it.
 */
export const PROJECTS: Project[] = [
  {
    id: "tracker",
    name: "Tracker App",
    line: "A tracker app (tasks + projects) built with electron",
    href: "/documents/Tracker.Setup.1.0.0.exe",
    action: "Download for Windows",
    color: "#FEAACA",
    look: {
      icon: "M6 4.5h12V21H6zM9.5 2.5h5v4h-5zM9 11h1M12.5 11H15M9 15.5h1M12.5 15.5H15",
    },
    screens: [
      ["Dashboard", "/images/tracker1.webp"],
      ["Tasks", "/images/tracker2.webp"],
      ["Projects", "/images/tracker3.webp"],
      ["Settings", "/images/tracker4.webp"],
    ],
  },
  {
    id: "recipe",
    name: "Recipe App",
    line: "A recipe app built with react native",
    href: "https://github.com/yjuwaheer/Recipe_App",
    action: "View on GitHub",
    color: "#FEC647",
    look: phone("/images/recipe1.webp"),
    screens: [
      ["Home", "/images/recipe1.webp"],
      ["Search", "/images/recipe2.webp"],
      ["Add", "/images/recipe3.webp"],
      ["Profile", "/images/recipe4.webp"],
      ["Settings", "/images/recipe5.webp"],
    ],
  },
  {
    id: "calculator",
    name: "Calculator App",
    line: "A calculator app built with react",
    href: "https://calculator-react-jet.vercel.app/",
    action: "Open the app",
    color: "#8CCAFF",
    look: {
      icon: "M5 2.5h14v19H5zM8 6h8v3H8zM8.5 13h.1M12 13h.1M15.5 13h.1M8.5 17h.1M12 17h.1M15.5 17h.1",
    },
    demo: "calculator",
  },
  {
    id: "whiteboard",
    name: "Whiteboard App",
    line: "A collaboration board built with nodejs",
    href: "https://whiteboard-hackathon.onrender.com/trial",
    action: "Open the app",
    color: "#FEAF9D",
    look: { icon: "M3 21l1.5-5L16 4.5 19.5 8 8 19.5zM13.5 7l3.5 3.5" },
    demo: "whiteboard",
  },
  {
    id: "design",
    name: "Design App",
    line: "Design resources",
    href: "https://github.com/yjuwaheer/React_Native_DesRsc",
    action: "View on GitHub",
    color: "#CEB9FE",
    look: phone("/images/design1.webp"),
    screens: [
      ["Home", "/images/design1.webp"],
      ["Favourites", "/images/design2.webp"],
    ],
  },
  {
    id: "mad-wizard",
    name: "Mad Wizard",
    line: "A game built with C++ & SFML",
    href: "https://www.youtube.com/watch?v=PsfP5HsXaV0",
    action: "Watch on YouTube",
    color: "#00EC89",
    look: {
      picture: {
        image: "/images/wizard1.webp",
        size: "auto 112%",
        position: "24% 40%",
      },
    },
    screens: [
      ["Gameplay", "/images/wizard.webp"],
      ["Screen 1", "/images/wizard1.webp"],
      ["Screen 2", "/images/wizard2.webp"],
    ],
    academic: true,
  },
  {
    id: "trading",
    name: "Trading App",
    line: "A web app made for my web development university course. It allows users to trade with in-built virtual currency.",
    href: "https://wild-blue-dove-gown.cyclic.app/",
    action: "Open the app",
    color: "#C0EA10",
    look: {
      icon: "M6 5v3M6 15v4M4 8h4v7H4zM12 3v4M12 13v4M10 7h4v6h-4zM18 8v3M18 17v3M16 11h4v6h-4z",
    },
    academic: true,
    featured: true,
  },
  {
    id: "forum",
    name: "Forum App",
    line: "A web app for users to ask questions. Tried to replicate Reddit.",
    href: "https://reddit-clone-yjuwaheer.vercel.app/",
    action: "Open the app",
    color: "#FFB67D",
    look: { icon: "M3 4h12v8H8l-3 3v-3H3zM18 9h3v8h-2v3l-3-3H9v-2" },
    featured: true,
  },
  {
    id: "todo",
    name: "Todo App",
    line: "A web app to store and organize tasks in 4 categories. Uses local storage to persist data.",
    href: "https://todo-app-react-kappa.vercel.app/",
    action: "Open the app",
    color: "#19E3D7",
    look: { icon: "M4 12.5l5.5 5.5L20.5 6" },
    featured: true,
  },
];

export const findProject = (id: string) =>
  PROJECTS.find((project) => project.id === id);

/** The project after this one, or undefined after the last. */
export const projectAfter = (id: string): Project | undefined =>
  PROJECTS[PROJECTS.findIndex((project) => project.id === id) + 1];
