import {
  ARCHIVED,
  CURRENT,
  findProject,
  Project,
  PROJECTS,
} from "../data/projects";

/**
 * The pages you went through to get here, outermost first, such as
 * ["home", "projects", "recipe"]. The last one fills the screen.
 */
export type Stack = string[];

const ABOUT = ["about", "story1", "story2", "story3", "dad", "more"];

const TITLES: Record<string, string> = {
  home: "Home",
  projects: "Projects",
  archive: "Archive",
  about: "About",
  story1: "My brief story",
  story2: "My brief story, part two",
  story3: "My brief story, part three",
  dad: "Dad",
  more: "More chapters",
  lost: "Page not found",
};

export const titleOf = (id: string): string => {
  const project = findProject(id);
  return project ? project.name : TITLES[id];
};

const PATHS: Record<string, string> = {
  home: "/",
  projects: "/projects",
  archive: "/projects/archive",
  about: "/about",
  story1: "/about/story",
  story2: "/about/story-2",
  story3: "/about/story-3",
  dad: "/about/dad",
  more: "/about/more",
};
PROJECTS.forEach((project) => {
  PATHS[project.id] = `/projects/${project.id}`;
});

export const pathOf = (id: string): string => PATHS[id] || "/";

// The menu entry a page belongs to.
export const sectionOf = (id: string): string => {
  if (id === "home" || id === "lost") return id;
  return ABOUT.includes(id) ? "about" : "projects";
};

export const sameStack = (a: Stack, b: Stack): boolean => a.join() === b.join();

// The way in to a page for someone who opens its address directly.
const wayTo = (id: string): Stack => {
  if (id === "home") return ["home"];
  const chapter = ABOUT.indexOf(id);
  if (chapter >= 0) return ["home", ...ABOUT.slice(0, chapter + 1)];
  if (id === "projects") return ["home", id];
  return findProject(id)?.archived
    ? ["home", "projects", "archive", id]
    : ["home", "projects", id];
};

/**
 * The page after a project: the next one in its list. The last new one leads to
 * the archive, and the last one there home.
 */
export const pageAfter = ({ id, archived }: Project): string => {
  const list = archived ? ARCHIVED : CURRENT;
  const next = list[list.findIndex((project) => project.id === id) + 1];
  if (next) return next.id;
  return archived ? "home" : "archive";
};

/**
 * Which pages an address stands for. Going back or forward, the browser hands
 * back the stack we saved with the address, so you return the way you came.
 */
export const stackFrom = (location: {
  pathname: string;
  state: unknown;
}): Stack => {
  const path = location.pathname.toLowerCase().replace(/\/+$/, "") || "/";
  const id = Object.keys(PATHS).find((key) => PATHS[key] === path);
  if (!id) return ["lost"];

  const saved = (location.state as { stack?: unknown } | null)?.stack;
  const usable =
    Array.isArray(saved) &&
    saved[saved.length - 1] === id &&
    saved.every((page) => page in PATHS);
  return usable ? (saved as Stack) : wayTo(id);
};
