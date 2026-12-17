import { DOWNLOADS } from "./site";
import type { System } from "./systems";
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

// An app that people download from its page.
interface Downloads {
  version: string;
  // The page offers the visitor's own system, or else the first one here.
  files: Partial<Record<System, { href: string; size?: string; needs: string }>>;
  // For a phone app: the address of its page as a code to scan from a computer.
  scan?: string;
}

export interface Project {
  // Also the address: /projects/<id>
  id: string;
  name: string;
  line: string;
  year: number;
  // What it was made with, and anything good to know. It goes on from "Made in 2026".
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
   * With only one picture there is nothing to flip, and its name is not shown.
   * A project in src/components/demos/index.ts shows its own copy instead.
   */
  live?: LiveApp;
  screens?: {
    shape: number;
    list: Screen[];
    // Of a phone app, without its phone.
    phone?: boolean;
  };
  downloads?: Downloads;
  academic?: boolean;
  // An older project: it moves from the Projects page to the Archive.
  archived?: boolean;
  // Also list it on the home page.
  featured?: boolean;
}

// Shows the top of a phone screenshot.
const phone = (image: string): WindowLook => ({
  picture: { image, size: "104% auto", position: "50% 24%" },
});

// The screens of an app, as [name, what it shows]. The images are named after both.
const screensOf = (id: string, screens: [string, string][]): Screen[] =>
  screens.map(([name, shows]) => ({
    name,
    image: `/images/apps/${id}-${name.toLowerCase().replace(" ", "-")}.webp`,
    shows,
  }));

// One picture of a site, taken in a window of 1424 by 800.
const site = (image: string, shows: string) => ({
  shape: 1.78,
  list: [{ name: "Home", image, shows }],
});

/**
 * Every project on the site, in order. To add one, add an entry here: its
 * window, page, address and place in the list all follow from it.
 */
export const PROJECTS: Project[] = [
  {
    id: "petit-pas",
    name: "Petit Pas",
    line: "A French course, one small step a day",
    year: 2026,
    facts: "with Next.js, React and TypeScript.",
    href: "https://petitpasweb.vercel.app",
    action: "Open the app",
    color: "#A9BBFF",
    look: {
      icon: "M7.5 2.5c2 0 3 2 3 4.5s-1 4.5-2.5 4.5S4.5 9.5 4.5 7s1-4.5 3-4.5zM5.5 14.5h4V16a2 2 0 0 1-4 0zM16.5 6.5c-2 0-3 2-3 4.5s1 4.5 2.5 4.5 3.5-2 3.5-4.5-1-4.5-3-4.5zM14.5 18.5h4V20a2 2 0 0 1-4 0z",
    },
    screens: site("/images/apps/petit-pas.webp", "The Petit Pas site"),
    featured: true,
  },
  {
    id: "where-ya-to",
    name: "Where Ya To",
    line: "A free-roam Newfoundland, starting in St. John's",
    year: 2026,
    facts: "with Next.js, React Three Fiber and Rapier.",
    href: "https://where-ya-to.vercel.app",
    action: "Open the app",
    color: "#F9A8F5",
    look: {
      picture: {
        image: "/images/apps/where-ya-to.webp",
        size: "450% auto",
        position: "11.4% 98%",
      },
    },
    screens: site("/images/apps/where-ya-to.webp", "The Where Ya To site"),
    featured: true,
  },
  {
    id: "cascade",
    name: "Cascade",
    line: "Live multiplayer CSS battles",
    year: 2026,
    facts: "with Next.js, React and Tailwind.",
    href: "https://cascadeweb-tau.vercel.app",
    action: "Open the app",
    color: "#FFDD4A",
    look: {
      picture: {
        image: "/images/apps/cascade.webp",
        size: "960% auto",
        position: "62% 53.5%",
      },
    },
    screens: site("/images/apps/cascade.webp", "The Cascade site"),
  },
  {
    id: "estateflow",
    name: "EstateFlow",
    line: "Property management for Canadian landlords and teams",
    year: 2026,
    facts: "with Next.js, React, Three.js and Supabase.",
    href: "https://estateflowhq.vercel.app",
    action: "Open the app",
    color: "#8FE8C0",
    look: { icon: "M3 11.5l9-8 9 8M5.5 9.5V20.5h13V9.5M10 20.5v-6h4v6" },
    screens: site("/images/apps/estateflow.webp", "The EstateFlow site"),
    featured: true,
  },
  {
    id: "inner-weather",
    name: "Inner Weather",
    line: "A playful mental health app",
    year: 2026,
    facts:
      "with React Native and Expo. There is no account, and nothing you write leaves the phone.",
    color: "#FFA48C",
    look: {
      icon: "M9 3.5V5M3.5 9H2M5.1 5.1l1 1M12.9 5.1l-1 1M5.6 12.2A3.6 3.6 0 0 1 12.4 8M9.5 20h8a3.2 3.2 0 0 0 .4-6.38A4.6 4.6 0 0 0 9 14.4 2.8 2.8 0 0 0 9.5 20z",
    },
    screens: {
      shape: 0.4628,
      phone: true,
      list: screensOf("inner-weather", [
        ["Today", "Today's forecast, and quick fixes for a bad moment"],
        ["Weather", "A calendar with the mood of each day as weather"],
        ["Sounds", "A sound booth, with rain and a campfire playing"],
        ["Breathe", "A breathing exercise"],
        ["Wind down", "Three small steps before bed"],
      ]),
    },
    downloads: {
      version: "1.0.0",
      files: {
        android: {
          href: `${DOWNLOADS}/inner-weather-1.0.0/Inner-Weather-1.0.0.apk`,
          needs: "Android 7 or later",
        },
      },
      scan: "/images/scans/inner-weather.svg",
    },
  },
  {
    id: "network-map",
    name: "Network Map",
    line: "A map of your home Wi-Fi",
    year: 2026,
    facts:
      "with Kotlin and Jetpack Compose. It finds every device on your Wi-Fi, and tells you when a new one joins. The home in these pictures is made up.",
    color: "#A5DBFF",
    look: {
      icon: "M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 6.2a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 0 0 0-11.6zM12 2a10 10 0 1 0 10 10M19.1 3.9a1 1 0 1 0 0 2 1 1 0 0 0 0-2z",
    },
    screens: {
      shape: 0.4482,
      phone: true,
      list: screensOf("network-map", [
        ["Map", "The devices of a home, in rings around the router"],
        ["Devices", "A list of the devices"],
        ["Activity", "What joined and left the network"],
        ["Tools", "Tools to test the network"],
      ]),
    },
    downloads: {
      version: "0.1.0",
      files: {
        android: {
          href: `${DOWNLOADS}/network-map-0.1.0/Network-Map-0.1.0.apk`,
          needs: "Android 10 or later",
        },
      },
      scan: "/images/scans/network-map.svg",
    },
  },
  {
    id: "murmur",
    name: "Murmur",
    line: "Record speech and get a transcript, entirely on your own computer",
    year: 2026,
    facts:
      "with Tauri, Rust and React. Nothing you record leaves the computer. The recordings in these pictures are samples.",
    color: "#5CD9CE",
    look: {
      picture: {
        image: "/images/apps/murmur-mo.webp",
        size: "128% auto",
        position: "52% 48%",
      },
    },
    screens: {
      shape: 1.6,
      list: screensOf("murmur", [
        ["Recording", "A recording in progress, with its words below the wave"],
        ["Transcript", "A recording with its summary and transcript"],
        ["Tasks", "The tasks that came out of the recordings"],
      ]),
    },
    downloads: {
      version: "0.1.0",
      files: {
        mac: {
          href: `${DOWNLOADS}/murmur-0.1.0/Murmur_0.1.0_arm64.dmg`,
          size: "18 MB",
          needs: "macOS 11 or later and an Apple chip",
        },
        windows: {
          href: `${DOWNLOADS}/murmur-0.1.0/Murmur_0.1.0_x64-setup.exe`,
          needs: "Windows 10 or later",
        },
        linux: {
          href: `${DOWNLOADS}/murmur-0.1.0/Murmur_0.1.0_amd64.AppImage`,
          needs: "a 64-bit computer",
        },
      },
    },
  },
  {
    id: "tracker",
    name: "Tracker App",
    line: "A tracker app (tasks + projects) built with electron",
    year: 2021,
    facts:
      "with Electron, React, TypeScript and Tailwind. It is a desktop app, so here is a copy of its window. The menu, the tasks and the settings all work.",
    href: "/documents/Tracker.Setup.1.0.0.exe",
    action: "Download for Windows",
    phoneNote: "Press a window to turn it sideways and use it.",
    color: "#FEAACA",
    look: {
      icon: "M6 4.5h12V21H6zM9.5 2.5h5v4h-5zM9 11h1M12.5 11H15M9 15.5h1M12.5 15.5H15",
    },
    archived: true,
  },
  {
    id: "recipe",
    name: "Recipe App",
    line: "A recipe app built with react native",
    year: 2022,
    facts:
      "with React Native and Expo. The real app finds its recipes through the Edamam API. This copy holds five of them.",
    href: "https://github.com/yjuwaheer/Recipe_App",
    action: "View on GitHub",
    color: "#FEC647",
    look: phone("/images/recipe1.webp"),
    archived: true,
  },
  {
    id: "calculator",
    name: "Calculator App",
    line: "A calculator app built with react",
    year: 2021,
    facts:
      "with React. It comes in three sets of colours, with a light and a dark mode.",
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
    archived: true,
  },
  {
    id: "whiteboard",
    name: "Whiteboard App",
    line: "A collaboration board built with nodejs",
    year: 2021,
    facts: "with Node, Express and Socket.IO, at the HackFrost hackathon.",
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
    archived: true,
  },
  {
    id: "design",
    name: "Design App",
    line: "Design resources",
    year: 2022,
    facts:
      "with React Native, Expo and Firebase. This copy holds eight of its resources.",
    href: "https://github.com/yjuwaheer/React_Native_DesRsc",
    action: "View on GitHub",
    color: "#CEB9FE",
    look: phone("/images/design1.webp"),
    archived: true,
  },
  {
    id: "mad-wizard",
    name: "Mad Wizard",
    line: "A game built with C++ & SFML",
    year: 2022,
    facts: "by a team of four, with C++, SFML and GLSL shaders.",
    href: "https://www.youtube.com/watch?v=PsfP5HsXaV0",
    action: "Watch on YouTube",
    links: [["Trailer", "https://www.youtube.com/watch?v=2XRu783aE84"]],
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
    archived: true,
  },
  {
    id: "trading",
    name: "Trading App",
    line: "A web app made for my web development university course. It allows users to trade with in-built virtual currency.",
    year: 2021,
    facts:
      "with Node, Express, EJS and MongoDB. The real site is offline, so here is a copy of it. Its prices and company figures are samples.",
    note: "Its Home and Learn pages are not in this copy.",
    phoneNote: "Press a window to turn it sideways and use it.",
    color: "#C0EA10",
    look: {
      icon: "M6 5v3M6 15v4M4 8h4v7H4zM12 3v4M12 13v4M10 7h4v6h-4zM18 8v3M18 17v3M16 11h4v6h-4z",
    },
    academic: true,
    archived: true,
  },
  {
    id: "forum",
    name: "Forum App",
    line: "A web app for users to ask questions. Tried to replicate Reddit.",
    year: 2022,
    facts: "with React, Firebase, Tailwind and Chakra UI.",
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
    archived: true,
  },
  {
    id: "todo",
    name: "Todo App",
    line: "A web app to store and organize tasks in 4 categories. Uses local storage to persist data.",
    year: 2021,
    facts: "with React.",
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
    archived: true,
  },
];

// The new ones are on the Projects page, and the others in the Archive.
export const CURRENT = PROJECTS.filter((project) => !project.archived);
export const ARCHIVED = PROJECTS.filter((project) => project.archived);

export const findProject = (id: string) =>
  PROJECTS.find((project) => project.id === id);
