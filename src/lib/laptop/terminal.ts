import Computer, { Line } from "./Computer";
import { fileAt, filesIn, isPlace, isWithin, pathTo, spotAt } from "./files";
import { isProgram } from "./programs";
import { inStJohns, monthOf } from "./time";

// What a command says. Nothing at all is fine, and null clears the screen.
type Answer = string | Line | Line[] | null | void;
type Command = (computer: Computer, words: string[], folder: string) => Answer;

const quiet = (text: string): Line => ({ text, kind: "quiet" });
const error = (text: string): Line => ({ text, kind: "error" });

const HELP = [
  ["ls  cd  pwd  tree", "look around"],
  ["cat  echo  touch  mkdir  mv  cp  rm", "work with files"],
  ["open  say  calc  cal  date  about  history  clear", "other things"],
  ["reboot  shutdown  exit", "power"],
];

const TOWER = [
  "        |>",
  "       _|_",
  "      |_o_|",
  "  _ _ |   |",
  " | U U U| |",
  " |  o  o  |",
  " |   __   |",
  "_|__|__|__|_",
];

// What this laptop is made of, half of it borrowed from yours.
export const aboutLaptop = (): [string, string][] => {
  const cores = window.navigator.hardwareConcurrency;
  const { width, height } = window.screen;
  return [
    ["System", "Signal Hill 1.0"],
    [
      "Chip",
      cores
        ? `Borrowing the ${cores} cores of your computer`
        : "Borrowed from your computer",
    ],
    ["Display", `${width} × ${height}, also yours`],
    ["Body", "3D, made in Blender"],
    ["Signed in as", "guest"],
  ];
};

// Works out something like (2 + 3) * 4. NaN if it is not a sum.
export const workOut = (sum: string): number => {
  const parts = sum.match(/\d+\.?\d*|\.\d+|[-+*/^()]|\S/g) || [];
  let at = 0;

  const single = (): number => {
    const part = parts[at++];
    if (part === "-") return -power();
    if (part !== "(") return /^[\d.]/.test(part || "") ? Number(part) : NaN;
    const inside = plus();
    return parts[at++] === ")" ? inside : NaN;
  };
  const power = (): number => {
    const base = single();
    if (parts[at] !== "^") return base;
    at++;
    return base ** power();
  };
  const times = (): number => {
    let result = power();
    while (parts[at] === "*" || parts[at] === "/") {
      const divided = parts[at++] === "/";
      const by = power();
      result = divided ? result / by : result * by;
    }
    return result;
  };
  const plus = (): number => {
    let result = times();
    while (parts[at] === "+" || parts[at] === "-") {
      const less = parts[at++] === "-";
      const by = times();
      result = less ? result - by : result + by;
    }
    return result;
  };

  const result = plus();
  return at < parts.length ? NaN : Number(result.toPrecision(12));
};

const isOption = (word: string) => word.startsWith("-");

// Programs open once the Terminal has said its line, so they end up in front.
const soon = (act: () => void, wait = 0) => {
  window.setTimeout(act, wait);
};

const COMMANDS: Record<string, Command> = {
  help: () => [
    ...HELP.map(([names, about]) => ({ text: names.padEnd(50) + about })),
    quiet("Tab finishes a name, and the up arrow brings back what you typed."),
  ],

  pwd: ({ state }, _, folder) => pathTo(state.fileTree, folder),
  whoami: () => "guest",
  hostname: () => "laptop",
  uname: () => "Signal Hill 1.0",
  sudo: () => error("guest is not in the sudoers file."),

  ls: ({ state: { fileTree } }, words, folder) => {
    const path = words.find((word) => !isOption(word)) || "";
    const id = fileAt(fileTree, path, folder);
    if (!id) return error(`ls: no such file or folder: ${path}`);
    if (fileTree[id].kind !== "folder") return fileTree[id].name;
    const names = filesIn(fileTree, id).map((inside) => ({
      name: fileTree[inside].name,
      folder: fileTree[inside].kind === "folder",
    }));
    return { text: "", names };
  },

  cd: (computer, [path = "~"], folder) => {
    const { fileTree } = computer.state;
    const id = fileAt(fileTree, path, folder);
    if (!id || fileTree[id].kind !== "folder") {
      return error(`cd: no such folder: ${path}`);
    }
    computer.put("terminal", { folder: id });
  },

  cat: ({ state: { fileTree } }, [path], folder) => {
    if (!path) return error("cat: which file?");
    const id = fileAt(fileTree, path, folder);
    if (!id) return error(`cat: no such file: ${path}`);
    const { kind, name, text = "" } = fileTree[id];
    if (kind === "folder") return error(`cat: ${name} is a folder`);
    if (kind === "painting" || kind === "photo") {
      return error(`That is a ${kind}. Try: open "${name}"`);
    }
    return text.split("\n").map((line) => ({ text: line }));
  },

  echo: (_, words) => words.join(" "),

  touch: (computer, [path = ""], folder) => {
    const { fileTree } = computer.state;
    const spot = spotAt(fileTree, path, folder);
    if (!spot?.name) return error("touch: which file?");
    if (fileAt(fileTree, path, folder)) return;
    computer.make(spot.folder, { kind: "note", name: spot.name, text: "" });
  },

  mkdir: (computer, [path = ""], folder) => {
    const { fileTree } = computer.state;
    const spot = spotAt(fileTree, path, folder);
    if (!spot?.name) return error("mkdir: which folder?");
    if (fileAt(fileTree, path, folder)) {
      return error(`mkdir: ${path} is already there`);
    }
    computer.make(spot.folder, { kind: "folder", name: spot.name });
  },

  rm: (computer, words, folder) => {
    const { fileTree } = computer.state;
    const path = words.find((word) => !isOption(word));
    if (!path) return error("rm: which file?");
    const id = fileAt(fileTree, path, folder);
    if (!id) return error(`rm: no such file: ${path}`);
    const { kind, name, in: above } = fileTree[id];
    if (isPlace(id)) return error(`rm: this laptop needs ${name}`);
    const all = words.some((word) => /^-.*r/i.test(word));
    if (kind === "folder" && !all) {
      return error(`rm: ${name} is a folder. Use rm -r`);
    }
    if (isWithin(fileTree, "trash", id)) {
      computer.erase(id);
      return quiet("Gone for good.");
    }
    if (isWithin(fileTree, id, folder)) {
      computer.put("terminal", { folder: above });
    }
    computer.move(id, "trash");
    return quiet("Moved to the Trash.");
  },

  mv: (computer, [path, target], folder) => {
    const { fileTree } = computer.state;
    const id = path && fileAt(fileTree, path, folder);
    if (!id || !target) return error("mv: say what, and where to");
    if (isPlace(id)) {
      return error(`mv: ${fileTree[id].name} stays where it is`);
    }
    const into = fileAt(fileTree, target, folder);
    if (into && fileTree[into].kind === "folder") {
      if (!computer.move(id, into)) return error("mv: that cannot go there");
      return;
    }
    const spot = spotAt(fileTree, target, folder);
    if (!spot) return error("mv: no such folder");
    if (spot.folder !== fileTree[id].in && !computer.move(id, spot.folder)) {
      return error("mv: that cannot go there");
    }
    computer.rename(id, spot.name);
  },

  cp: (computer, [path, target], folder) => {
    const { fileTree } = computer.state;
    const id = path && fileAt(fileTree, path, folder);
    if (!id || !target) return error("cp: say what, and where to");
    const { kind, name, text, strokes, shot } = fileTree[id];
    if (kind === "folder") return error("cp: only files, sorry");
    const into = fileAt(fileTree, target, folder);
    const spot =
      into && fileTree[into].kind === "folder"
        ? { folder: into, name }
        : spotAt(fileTree, target, folder);
    if (!spot) return error("cp: no such folder");
    computer.make(spot.folder, { kind, name: spot.name, text, strokes, shot });
  },

  tree: ({ state: { fileTree } }, _, folder) => {
    const lines: Line[] = [{ text: pathTo(fileTree, folder) }];
    const walk = (at: string, before: string) =>
      filesIn(fileTree, at).forEach((id, index, all) => {
        const last = index === all.length - 1;
        lines.push({
          text: before + (last ? "└── " : "├── ") + fileTree[id].name,
        });
        if (fileTree[id].kind === "folder") {
          walk(id, before + (last ? "    " : "│   "));
        }
      });
    walk(folder, "");
    return lines;
  },

  open: (computer, words, folder) => {
    const typed = words.join(" ");
    const name = typed.toLowerCase();
    if (!typed) {
      computer.put("files", { folder });
      return soon(() => computer.start("files"));
    }
    if (isProgram(name)) return soon(() => computer.start(name));
    const id = fileAt(computer.state.fileTree, words[0], folder);
    if (!id) return error(`open: no such file or program: ${typed}`);
    soon(() => computer.open(id));
  },

  date: ({ state }) =>
    inStJohns(new Date(Math.max(Date.now(), state.now.getTime())), {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    }),

  cal: ({ state }) => {
    const { name, year, first, days } = monthOf(state.now);
    const cells = [
      ...Array(first).fill("  "),
      ...Array.from({ length: days }, (_, day) => String(day + 1).padStart(2)),
    ];
    const weeks: Line[] = [];
    while (cells.length) weeks.push({ text: cells.splice(0, 7).join(" ") });
    return [
      { text: `${name} ${year}`.padStart(14) },
      quiet("Su Mo Tu We Th Fr Sa"),
      ...weeks,
    ];
  },

  calc: (_, words) => {
    const result = workOut(words.join(" "));
    return Number.isFinite(result)
      ? String(result)
      : error("calc: try something like calc (2 + 3) * 4");
  },

  say: ({ state }, words) => {
    if (!words.length) return error("say: say what?");
    if (!window.speechSynthesis) return error("say: this browser has no voice");
    const speech = new SpeechSynthesisUtterance(words.join(" "));
    speech.volume = state.volume;
    window.speechSynthesis.speak(speech);
  },

  about: ({ stand }) => {
    const about = aboutLaptop().map((line) => line.join(": "));
    if (!stand.wide) return about.map((text) => ({ text }));
    const beside = ["guest@laptop", ...about];
    return TOWER.map((line, index) => ({
      text: line.padEnd(15) + (beside[index] || ""),
    }));
  },

  history: ({ state }) =>
    state.terminal.typed.map((text, index) => ({
      text: `${String(index + 1).padStart(3)}  ${text}`,
    })),

  clear: () => null,

  reboot: (computer) => {
    soon(() => computer.restart(), 250);
    return "Restarting…";
  },
  shutdown: (computer) => {
    soon(() => computer.shutDown(), 250);
    return "Shutting down…";
  },
  exit: (computer) => soon(() => computer.close("terminal")),
};

const toLines = (answer: Exclude<Answer, null>): Line[] => {
  if (!answer) return [];
  const all = Array.isArray(answer) ? answer : [answer];
  return all.map((line) => (typeof line === "string" ? { text: line } : line));
};

// Words, and whatever is between quotes as one of them.
const wordsIn = (text: string) =>
  (text.match(/"[^"]*"|'[^']*'|>>|>|[^\s>]+/g) || []).map((word) =>
    /^(["']).*\1$/.test(word) ? word.slice(1, -1) : word
  );

// Puts what a command said in a file, instead of on the screen.
const write = (
  computer: Computer,
  lines: Line[],
  path: string,
  folder: string,
  after: boolean
): Line[] => {
  const { fileTree } = computer.state;
  const text = lines
    .map(({ text, names }) =>
      names ? names.map(({ name }) => name).join("\n") : text
    )
    .join("\n");
  const spot = path ? spotAt(fileTree, path, folder) : undefined;
  const id = path ? fileAt(fileTree, path, folder) : undefined;
  if (!spot?.name || (id && fileTree[id].kind !== "note")) {
    return [error(`Cannot write to ${path || "nothing"}`)];
  }
  if (id) {
    computer.change(id, {
      text: after ? `${fileTree[id].text}\n${text}` : text,
    });
  } else {
    computer.make(spot.folder, { kind: "note", name: spot.name, text });
  }
  return [];
};

// Does what you typed in the Terminal.
export const run = (computer: Computer, typed: string) => {
  const { lines, folder, typed: before } = computer.state.terminal;
  const at = pathTo(computer.state.fileTree, folder);
  const prompt: Line = { text: typed, kind: "typed", at };
  if (!typed.trim()) {
    return computer.put("terminal", { lines: [...lines, prompt] });
  }
  computer.put("terminal", { typed: [...before, typed.trim()].slice(-60) });

  const all = wordsIn(typed);
  const arrow = all.findIndex((word) => word === ">" || word === ">>");
  const [name = "", ...words] = arrow < 0 ? all : all.slice(0, arrow);
  const key = name.toLowerCase();
  const answer = Object.prototype.hasOwnProperty.call(COMMANDS, key)
    ? COMMANDS[key](computer, words, folder)
    : error(`${name}: no such command. Type help to see what there is.`);
  if (answer === null) return computer.put("terminal", { lines: [] });

  let said = toLines(answer);
  if (arrow >= 0 && said.every(({ kind }) => kind !== "error")) {
    const path = all[arrow + 1] || "";
    said = write(computer, said, path, folder, all[arrow] === ">>");
  }
  computer.put("terminal", { lines: [...lines, prompt, ...said].slice(-300) });
};

// Finishes the name you are typing, if there is only one it can be.
export const complete = (
  { state: { fileTree, terminal } }: Computer,
  typed: string
): string => {
  const [last, part] = [/"?([^\s"]*)$/.exec(typed)].map((match) => [
    match?.[0] || "",
    match?.[1] || "",
  ])[0];
  const isCommand = !/\s/.test(typed.trimStart());
  const spot = isCommand ? undefined : spotAt(fileTree, part, terminal.folder);
  if (!isCommand && !spot) return typed;

  const start = spot ? spot.name : part;
  const names = spot
    ? filesIn(fileTree, spot.folder).map(
        (id) => fileTree[id].name + (fileTree[id].kind === "folder" ? "/" : "")
      )
    : Object.keys(COMMANDS);
  const fitting = names.filter((name) =>
    name.toLowerCase().startsWith(start.toLowerCase())
  );
  if (fitting.length !== 1) return typed;

  const path = part.slice(0, part.length - start.length) + fitting[0];
  const quoted = /\s/.test(path) ? `"${path}"` : path;
  return (
    typed.slice(0, typed.length - last.length) + quoted + (isCommand ? " " : "")
  );
};
