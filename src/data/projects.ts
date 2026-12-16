import type { WindowLook } from "./windows";

// A picture to flip to, with what it shows.
export interface Screen {
  name: string;
  image: string;
  shows: string;
  // For a film: a picture to show in its place once it is paused.
  paused?: string;
}

// An app that opens inside the page.
interface LiveApp {
  // Shown until it is opened, and the one a phone gets.
  image: string;
  phoneImage: string;
  // How wide a window the app needs, in pixels. The image is of that window.
  width: number;
  // For an app that sleeps when nobody uses it: a picture on its own site, which
  // only loads once the app is awake.
  wakeSign?: string;
}

export interface Project {
  // Also the address: /projects/<id>
  id: string;
  name: string;
  line: string;
  // When it was made, with what, and anything good to know.
  facts: string;
  // Where the button goes, and what it says.
  href?: string;
  action?: string;
  // More links, as [label, address].
  links?: [string, string][];
  // A last line under the buttons, for wide screens and for phones.
  note?: string;
  phoneNote?: string;
  // The colour of the project's page. Keep it light, the text on it is dark.
  color: string;
  // What you see in the project's window before going in. Leave it out for a star.
  look?: WindowLook;
  /**
   * What fills the rest of the page: the app itself, or pictures to flip
   * through. Those all have the same shape, their width divided by their height.
   * A project in src/components/demos/index.ts shows its own copy instead.
   */
  live?: LiveApp;
  screens?: { shape: number; list: Screen[] };
  academic?: boolean;
  // Also list it on the home page.
  featured?: boolean;
}

// Shows the top of a phone screenshot.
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
    facts:
      "Made in 2021 with Electron, React, TypeScript and Tailwind. It is a desktop app, so here is a copy of its window. The menu, the tasks and the settings all work.",
    href: "/documents/Tracker.Setup.1.0.0.exe",
    action: "Download for Windows",
    phoneNote: "Drag it sideways to see the whole window.",
    color: "#FEAACA",
    look: {
      icon: "M6 4.5h12V21H6zM9.5 2.5h5v4h-5zM9 11h1M12.5 11H15M9 15.5h1M12.5 15.5H15",
    },
  },
  {
    id: "recipe",
    name: "Recipe App",
    line: "A recipe app built with react native",
    facts:
      "Made in 2022 with React Native and Expo. The real app finds its recipes through the Edamam API. This copy holds five of them.",
    href: "https://github.com/yjuwaheer/Recipe_App",
    action: "View on GitHub",
    color: "#FEC647",
    look: phone("/images/recipe1.webp"),
  },
  {
    id: "calculator",
    name: "Calculator App",
    line: "A calculator app built with react",
    facts:
      "Made in 2021 with React. It comes in three sets of colours, with a light and a dark mode.",
    href: "https://calculator-react-jet.vercel.app/",
    action: "Open the app",
    links: [["See the code", "https://github.com/yjuwaheer/Calculator_React"]],
    color: "#8CCAFF",
    look: {
      icon: "M5 2.5h14v19H5zM8 6h8v3H8zM8.5 13h.1M12 13h.1M15.5 13h.1M8.5 17h.1M12 17h.1M15.5 17h.1",
    },
    live: {
      image: "/images/apps/calculator.webp",
      phoneImage: "/images/apps/calculator-phone.webp",
      width: 1040,
    },
  },
  {
    id: "whiteboard",
    name: "Whiteboard App",
    line: "A collaboration board built with nodejs",
    facts:
      "Made in 2021 with Node, Express and Socket.IO, at the HackFrost hackathon.",
    href: "https://whiteboard-hackathon.onrender.com/trial",
    action: "Open the app",
    links: [
      ["See the code", "https://github.com/yjuwaheer/Hackfrost_Whiteboard"],
    ],
    note: "It sleeps when nobody is drawing, so it can take a minute to wake up.",
    color: "#FEAF9D",
    look: { icon: "M3 21l1.5-5L16 4.5 19.5 8 8 19.5zM13.5 7l3.5 3.5" },
    live: {
      image: "/images/apps/whiteboard.webp",
      phoneImage: "/images/apps/whiteboard-phone.webp",
      width: 1040,
      wakeSign: "https://whiteboard-hackathon.onrender.com/assets/YOOT.png",
    },
  },
  {
    id: "design",
    name: "Design App",
    line: "Design resources",
    facts:
      "Made in 2022 with React Native, Expo and Firebase. This copy holds eight of its resources.",
    href: "https://github.com/yjuwaheer/React_Native_DesRsc",
    action: "View on GitHub",
    color: "#CEB9FE",
    look: phone("/images/design1.webp"),
  },
  {
    id: "mad-wizard",
    name: "Mad Wizard",
    line: "A game built with C++ & SFML",
    facts: "Made in 2022 by a team of four, with C++, SFML and GLSL shaders.",
    href: "https://www.youtube.com/watch?v=PsfP5HsXaV0",
    action: "Watch on YouTube",
    links: [
      ["Trailer", "https://www.youtube.com/watch?v=2XRu783aE84"],
      ["Demo", "https://youtu.be/TXDDhg4gdHA"],
      ["Presentation", "https://www.youtube.com/watch?v=OpwiS1YRkjk"],
    ],
    note: "The keys: W, A, S and D move, space shoots, 1 to 4 attack and P pauses.",
    color: "#00EC89",
    look: {
      picture: {
        image: "/images/wizard1.webp",
        size: "auto 112%",
        position: "24% 40%",
      },
    },
    screens: {
      shape: 1.6732,
      list: [
        {
          name: "Menu",
          image: "/images/apps/wizard-menu.webp",
          shows: "The main menu of the game",
        },
        {
          name: "Map",
          image: "/images/wizard2.webp",
          shows: "The map, with houses, a windmill and a castle",
        },
        {
          name: "Level",
          image: "/images/apps/wizard-level.webp",
          paused: "/images/wizard1.webp",
          shows: "A level in the forest: the wizard faces an enemy on a bridge",
        },
      ],
    },
    academic: true,
  },
  {
    id: "trading",
    name: "Trading App",
    line: "A web app made for my web development university course. It allows users to trade with in-built virtual currency.",
    facts:
      "Made in 2021 with Node, Express, EJS and MongoDB. The real site is offline, so here is a copy of it. Its prices and company figures are samples.",
    note: "Its Home and Learn pages are not in this copy.",
    phoneNote: "Drag it sideways to see the whole window.",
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
    facts: "Made in 2022 with React, Firebase, Tailwind and Chakra UI.",
    href: "https://reddit-clone-yjuwaheer.vercel.app/",
    action: "Open the app",
    links: [["See the code", "https://github.com/yjuwaheer/Reddit_Clone"]],
    live: {
      image: "/images/apps/forum.webp",
      phoneImage: "/images/apps/forum-phone.webp",
      width: 1040,
    },
    color: "#FFB67D",
    look: { icon: "M3 4h12v8H8l-3 3v-3H3zM18 9h3v8h-2v3l-3-3H9v-2" },
    featured: true,
  },
  {
    id: "todo",
    name: "Todo App",
    line: "A web app to store and organize tasks in 4 categories. Uses local storage to persist data.",
    facts: "Made in 2021 with React.",
    href: "https://todo-app-react-kappa.vercel.app/",
    action: "Open the app",
    links: [["See the code", "https://github.com/yjuwaheer/Todo_App_React"]],
    live: {
      image: "/images/apps/todo.webp",
      phoneImage: "/images/apps/todo-phone.webp",
      width: 1120,
    },
    color: "#19E3D7",
    look: { icon: "M4 12.5l5.5 5.5L20.5 6" },
    featured: true,
  },
];

export const findProject = (id: string) =>
  PROJECTS.find((project) => project.id === id);

// The project after this one, or undefined after the last.
export const projectAfter = (id: string): Project | undefined =>
  PROJECTS[PROJECTS.findIndex((project) => project.id === id) + 1];
