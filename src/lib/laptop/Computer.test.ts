import Computer from "./Computer";
import { fileAt, filesIn, pathTo } from "./files";
import { DOCK_HEIGHT, MENU_BAR } from "./programs";
import { standIn } from "./stand";
import { complete, run, workOut } from "./terminal";

const WIDE = standIn(1360, 820);

beforeEach(() => {
  jest.useFakeTimers();
  window.localStorage.clear();
});
afterEach(() => jest.useRealTimers());

const start = () => new Computer(WIDE);

// Types lines in the Terminal, and gives back what the last one said.
const type = (computer: Computer, ...typed: string[]) => {
  let before = 0;
  typed.forEach((line) => {
    before = computer.state.terminal.lines.length;
    run(computer, line);
  });
  return computer.state.terminal.lines
    .slice(before + 1)
    .map(({ text, names }) =>
      names ? names.map(({ name }) => name).join(" ") : text
    )
    .join("\n");
};

describe("files", () => {
  test("new ones get a name of their own", () => {
    const computer = start();
    computer.make("desktop", { kind: "folder", name: "Trip" });
    computer.make("desktop", { kind: "folder", name: "trip" });
    computer.make("desktop", { kind: "note", name: "Welcome.txt", text: "" });
    const names = filesIn(computer.state.fileTree, "desktop").map(
      (id) => computer.state.fileTree[id].name
    );
    expect(names).toEqual([
      "Trip",
      "trip 2",
      "Iceberg",
      "Welcome 2.txt",
      "Welcome.txt",
    ]);
  });

  test("a folder never ends up inside itself", () => {
    const computer = start();
    type(computer, "mkdir a", "mkdir a/b");
    const a = fileAt(computer.state.fileTree, "/a", "home") as string;
    const b = fileAt(computer.state.fileTree, "/a/b", "home") as string;
    expect(computer.move(a, b)).toBeFalsy();
    expect(computer.move(a, a)).toBeFalsy();
    expect(computer.move("desktop", a)).toBeFalsy();
    expect(pathTo(computer.state.fileTree, b)).toBe("~/a/b");
  });

  test("what is in the Trash goes back to where it came from", () => {
    const computer = start();
    computer.move("iceberg", "pictures");
    computer.move("iceberg", "trash");
    expect(computer.state.fileTree.iceberg.in).toBe("trash");
    computer.putBack("iceberg");
    expect(computer.state.fileTree.iceberg.in).toBe("pictures");
    computer.move("iceberg", "trash");
    computer.emptyTrash();
    expect(computer.state.fileTree.iceberg).toBeUndefined();
  });
});

describe("what it keeps", () => {
  test("files are there the next time, and windows are not", () => {
    const computer = start();
    const unplug = computer.plugIn();
    computer.unlock();
    computer.start("notes");
    computer.change("welcome", { text: "Back soon" });
    jest.advanceTimersByTime(3000);
    unplug();

    const next = start();
    expect(next.state.fileTree.welcome.text).toBe("Back soon");
    expect(next.state.windows).toHaveLength(0);
    next.wipe();
    expect(next.state.fileTree.welcome.text).toMatch(/^Hello!/);
    expect(start().state.fileTree.welcome.text).toMatch(/^Hello!/);
  });

  test.each(["nonsense", "{}", '{"version":1,"files":{"home":{}}}'])(
    "starts afresh from %s",
    (kept) => {
      window.localStorage.setItem("laptop", kept);
      expect(start().state.fileTree.welcome.name).toBe("Welcome.txt");
    }
  );
});

describe("windows", () => {
  const shape = (computer: Computer) => {
    const { x, y, width, height } = computer.state.windows[0];
    return { x, y, width, height };
  };

  test("go back to their own size after filling the screen", () => {
    const computer = start();
    computer.start("files");
    const own = shape(computer);
    computer.fill("files");
    expect(shape(computer)).toMatchObject({
      x: 0,
      width: WIDE.screen.width,
    });
    computer.fill("files");
    expect(shape(computer)).toEqual(own);
  });

  test("stay above the dock when the screen gets smaller", () => {
    const computer = start();
    computer.start("browser");
    const small = standIn(900, 600);
    computer.fit(small);
    const { x, y, width, height } = shape(computer);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(MENU_BAR);
    expect(x + width).toBeLessThanOrEqual(small.screen.width);
    expect(y + height).toBeLessThanOrEqual(small.screen.height - DOCK_HEIGHT);

    computer.fill("browser");
    computer.fit(WIDE);
    expect(shape(computer).width).toBe(WIDE.screen.width);
  });
});

describe("the Terminal", () => {
  test("works with files", () => {
    const computer = start();
    expect(type(computer, "ls")).toBe("Desktop Documents Pictures");
    expect(type(computer, 'mkdir "My stuff"', 'cd "my stuff"', "pwd")).toBe(
      "~/My stuff"
    );
    expect(type(computer, "echo one > a.txt", "echo two >> a.txt")).toBe("");
    expect(type(computer, "cat a.txt")).toBe("one\ntwo");
    expect(type(computer, "mv a.txt b.txt", "ls")).toBe("b.txt");
    expect(type(computer, "cp b.txt ~/Desktop", "ls /Desktop")).toContain(
      "b.txt"
    );
    expect(type(computer, "rm b.txt", "ls ~/Trash")).toBe("b.txt");
    expect(type(computer, "cd ..", "pwd")).toBe("~");
  });

  test("says so when something cannot be done", () => {
    const computer = start();
    expect(type(computer, "cd nowhere")).toBe("cd: no such folder: nowhere");
    expect(type(computer, "rm -rf ~")).toBe("rm: this laptop needs guest");
    expect(type(computer, "rm Desktop")).toBe("rm: this laptop needs Desktop");
    expect(type(computer, "toString")).toContain("no such command");
    expect(type(computer, "echo x > Desktop")).toBe("Cannot write to Desktop");
  });

  test("finishes names", () => {
    const computer = start();
    type(computer, 'mkdir "My stuff"');
    expect(complete(computer, "mkd")).toBe("mkdir ");
    expect(complete(computer, "cd Doc")).toBe("cd Documents/");
    expect(complete(computer, "cd my")).toBe('cd "My stuff/"');
    expect(complete(computer, "cd D")).toBe("cd D");
  });

  test.each([
    ["(2 + 3) * 4", 20],
    ["2 ^ 3 ^ 2", 512],
    ["-2 ^ 2", -4],
    ["0.1 + 0.2", 0.3],
    ["7 - 2 - 1", 4],
    ["2 +", NaN],
    ["alert(1)", NaN],
    ["1 / 0", Infinity],
  ])("works out %s", (sum, result) => {
    expect(workOut(sum)).toBe(result);
  });
});
