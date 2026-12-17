import Computer, { MenuItem, OpenWindow } from "./Computer";
import { isPlace, isWithin } from "./files";
import { newGame } from "./mines";
import { ProgramId, PROGRAMS } from "./programs";

type Entry = MenuItem | false | undefined | "";

// Leaves out what does not apply.
const list = (...items: Entry[]): MenuItem[] =>
  items.filter((item): item is MenuItem => item === null || !!item);

export const emptyTrash = (computer: Computer): MenuItem[] => [
  { name: "Empty Trash", act: () => computer.emptyTrash() },
];

// What you can make in a folder.
export const newIn = (computer: Computer, folder: string): MenuItem[] => [
  { name: "New Folder", act: () => computer.newFolder(folder) },
  { name: "New Note", act: () => computer.newNote(folder) },
  { name: "New Painting", act: () => computer.newPainting(folder) },
];

export const desktopMenu = (computer: Computer): MenuItem[] => [
  ...newIn(computer, "desktop"),
  null,
  { name: "Tidy Up", act: () => computer.tidyUp() },
  { name: "Change Wallpaper…", act: () => computer.start("settings") },
];

export const trashMenu = (computer: Computer): MenuItem[] => [
  { name: "Open", act: () => computer.open("trash") },
  ...emptyTrash(computer),
];

export const USE_AS_WALLPAPER = "Use as Wallpaper";

export const fileMenu = (computer: Computer, id: string): MenuItem[] => {
  const { fileTree } = computer.state;
  if (isWithin(fileTree, "trash", id)) {
    return [
      { name: "Put Back", act: () => computer.putBack(id) },
      { name: "Delete for Good", act: () => computer.erase(id) },
    ];
  }
  const own = !isPlace(id);
  return list(
    { name: "Open", act: () => computer.open(id) },
    own && {
      name: "Rename",
      act: () => computer.set({ naming: id, selected: id }),
    },
    fileTree[id].kind === "painting" && {
      name: USE_AS_WALLPAPER,
      act: () => computer.set({ wallpaper: id }),
    },
    own && null,
    own && { name: "Move to Trash", act: () => computer.move(id, "trash") }
  );
};

// What only this program can do.
const ownMenu = (computer: Computer, id: ProgramId): MenuItem[] => {
  const { state } = computer;
  const toTrash = (file?: string) =>
    file && {
      name: "Move to Trash",
      act: () => computer.move(file, "trash"),
    };

  switch (id) {
    case "files":
      return state.files.folder === "trash"
        ? emptyTrash(computer)
        : newIn(computer, state.files.folder);
    case "browser":
      return [
        { name: "Start Page", act: () => computer.visit({ kind: "start" }) },
        { name: "Back", act: () => computer.step(-1) },
        { name: "Forward", act: () => computer.step(1) },
      ];
    case "notes":
      return list(
        { name: "New Note", act: () => computer.newNote() },
        toTrash(state.notes.open)
      );
    case "paint": {
      const { open } = state.paint;
      return list(
        { name: "New Painting", act: () => computer.newPainting() },
        open && {
          name: USE_AS_WALLPAPER,
          act: () => computer.set({ wallpaper: open }),
        },
        toTrash(open)
      );
    }
    case "beats":
      return [
        {
          name: state.beats.playing ? "Stop" : "Play",
          act: () => computer.play(),
        },
        { name: "Clear", act: () => computer.clearBeat() },
      ];
    case "mines":
      return [
        { name: "New Game", act: () => computer.put("mines", newGame()) },
      ];
    case "terminal":
      return [
        { name: "Clear", act: () => computer.put("terminal", { lines: [] }) },
      ];
    default:
      return [];
  }
};

// The menu of the program in front. Without one, it is that of the desktop.
export const programMenu = (
  computer: Computer,
  open?: OpenWindow
): MenuItem[] => {
  if (!open) return desktopMenu(computer);
  const { id, before } = open;
  const { wide } = computer.stand;
  const own = ownMenu(computer, id);
  return list(
    ...own,
    own.length > 0 && null,
    wide && { name: "Put Away", act: () => computer.putAway(id) },
    wide &&
      !PROGRAMS[id].fixed && {
        name: before ? "Make Smaller" : "Fill the Screen",
        act: () => computer.fill(id),
      },
    { name: "Close", act: () => computer.close(id) }
  );
};

export const laptopMenu = (computer: Computer): MenuItem[] => [
  { name: "About This Laptop", act: () => computer.start("about") },
  { name: "Settings…", act: () => computer.start("settings") },
  null,
  { name: "Lock Screen", act: () => computer.lock() },
  { name: "Sleep", act: () => computer.sleep() },
  { name: "Restart", act: () => computer.restart() },
  { name: "Shut Down", act: () => computer.shutDown() },
  null,
  { name: "Leave the Laptop", act: () => computer.leave() },
];
