import { ICEBERG } from "../../data/iceberg";
import type { Sky } from "./sky";

export type Point = [number, number];

// One thing you did to a painting. The paper is 1000 by 640.
export interface Stroke {
  // "paper" fills the paper, and "clear" starts again with a clean one.
  kind: "brush" | "line" | "box" | "oval" | "paper" | "clear";
  // A color, or "paper" for the color of the paper: that is the eraser.
  color: string;
  // How thick it is. Without this a shape is filled.
  width?: number;
  points: Point[];
}

// The looks of the Camera, which stay with each photo.
export type Look = "natural" | "mono" | "warm" | "cool" | "poster";

// A photo: what the camera saw, or the picture of St. John's it stood in for.
export interface Shot {
  look: Look;
  // When it was taken.
  at: number;
  // A JPEG, as a data address.
  src?: string;
  from?: "row" | "hill";
  sky?: Sky;
  sun?: number;
}

export interface LaptopFile {
  kind: "folder" | "note" | "painting" | "photo";
  name: string;
  // The folder it is in. Home and the Trash are not in any.
  in?: string;
  text?: string;
  strokes?: Stroke[];
  shot?: Shot;
  // Where you put it on the desktop. Until then it lines up with the others.
  x?: number;
  y?: number;
  // The folder it was in before it went to the Trash.
  from?: string;
}

export type Files = Record<string, LaptopFile>;

export const NEW_PAINTING = "Untitled painting";

const WELCOME = `Hello!

This laptop works. You are signed in as guest, so make yourself at home.

- Write notes, paint, and keep them in folders.
- Drag windows around, or to the side of the screen to fill half of it.
- Right-click the desktop for more.
- The wallpaper is St. John's, and its sun sets when the real one does.

Everything you make stays in your own browser. Nobody else can see it.`;

const WELCOME_PHONE = `Hello!

This laptop works, on a phone too. You are signed in as guest, so make yourself at home.

- Write notes, paint, and keep them in folders.
- Clear the mines, or make a beat.
- The wallpaper is St. John's, and its sun sets when the real one does.

Everything you make stays in your own browser. Nobody else can see it.`;

const TIPS = `Things to type in the Terminal:

help
ls
cd Pictures
echo Hello > hello.txt
cat hello.txt
open hello.txt
tree
cal
about`;

// What is on the laptop when you first find it.
export const firstFiles = (phone = false): Files => ({
  home: { kind: "folder", name: "guest" },
  desktop: { kind: "folder", name: "Desktop", in: "home" },
  documents: { kind: "folder", name: "Documents", in: "home" },
  pictures: { kind: "folder", name: "Pictures", in: "home" },
  trash: { kind: "folder", name: "Trash" },
  welcome: {
    kind: "note",
    name: "Welcome.txt",
    in: "desktop",
    text: phone ? WELCOME_PHONE : WELCOME,
  },
  iceberg: {
    kind: "painting",
    name: "Iceberg",
    in: "desktop",
    strokes: ICEBERG,
  },
  tips: {
    kind: "note",
    name: "Terminal tips.txt",
    in: "documents",
    text: TIPS,
  },
});

// The folders the laptop cannot do without.
export const PLACES = ["home", "desktop", "documents", "pictures", "trash"];
export const isPlace = (id: string) => PLACES.includes(id);

const byName = (a: LaptopFile, b: LaptopFile) =>
  a.name.localeCompare(b.name, "en", { numeric: true });

// What is in a folder: the folders first, and then by name.
export const filesIn = (files: Files, folder: string): string[] =>
  Object.keys(files)
    .filter((id) => files[id].in === folder)
    .sort((a, b) => {
      const first =
        Number(files[b].kind === "folder") - Number(files[a].kind === "folder");
      return first || byName(files[a], files[b]);
    });

// Whether a file is a folder, or anywhere inside it.
export const isWithin = (
  files: Files,
  folder: string,
  id: string | undefined
): boolean => {
  for (let at = id; at; at = files[at]?.in) if (at === folder) return true;
  return false;
};

// Everything of one kind that is not in the Trash.
export const allOf = (files: Files, kind: LaptopFile["kind"]): string[] =>
  Object.keys(files).filter(
    (id) => files[id].kind === kind && !isWithin(files, "trash", id)
  );

export const notesOf = (files: Files) =>
  allOf(files, "note").sort((a, b) => byName(files[a], files[b]));

// A name nothing else in the folder has: "plan.txt", "plan 2.txt" and so on.
export const freeName = (
  files: Files,
  folder: string,
  name: string,
  except?: string
): string => {
  const taken = filesIn(files, folder)
    .filter((id) => id !== except)
    .map((id) => files[id].name.toLowerCase());
  if (!taken.includes(name.toLowerCase())) return name;

  const [, start, ending = ""] = name.match(/^(.*?)(\.[a-z]+)?$/i) as string[];
  let count = 2;
  const next = () => `${start} ${count}${ending}`;
  while (taken.includes(next().toLowerCase())) count++;
  return next();
};

// The way to a file as the Terminal writes it, such as ~/Pictures/Iceberg.
export const pathTo = (files: Files, id: string): string => {
  if (id === "home") return "~";
  if (id === "trash") return "~/Trash";
  const { in: folder = "home", name } = files[id];
  return `${pathTo(files, folder)}/${name}`;
};

// And back: the file at a path, as seen from a folder.
export const fileAt = (
  files: Files,
  path: string,
  folder: string
): string | undefined => {
  let at = /^[~/]/.test(path) ? "home" : folder;
  const steps = path.replace(/^(~|\/)/, "").split("/");
  for (const step of steps) {
    const name = step.toLowerCase();
    if (step === "..") at = files[at].in || at;
    else if (at === "home" && name === "trash") at = "trash";
    else if (step && step !== ".") {
      const next = filesIn(files, at).find(
        (id) => files[id].name.toLowerCase() === name
      );
      if (!next) return undefined;
      at = next;
    }
  }
  return at;
};

// Where a file that may not be there yet would go, and what it would be called.
export const spotAt = (files: Files, path: string, folder: string) => {
  const cut = path.lastIndexOf("/");
  const into =
    cut < 0 ? folder : fileAt(files, path.slice(0, cut) || "/", folder);
  if (!into || files[into].kind !== "folder") return undefined;
  return { folder: into, name: path.slice(cut + 1) };
};
