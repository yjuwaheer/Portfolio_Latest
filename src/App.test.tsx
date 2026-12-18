import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import App from "./App";
// Data
import { ARCHIVED, CURRENT, Project, PROJECTS } from "./data/projects";
import type { System } from "./data/systems";

beforeEach(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  // With motion reduced, the camera jumps instead of flying.
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduced-motion"),
  })) as typeof window.matchMedia;
});

const open = (path: string) => {
  window.history.pushState(null, "", path);
  return render(<App />);
};

// The name of the page that fills the screen. The others are hidden.
const page = () => screen.getByRole("region").getAttribute("aria-label");

// The name of the page after a project.
const nameAfter = (project: Project) => {
  const list = project.archived ? ARCHIVED : CURRENT;
  const next = list[list.indexOf(project) + 1];
  return next ? next.name : project.archived ? "Home" : "Archive";
};

test.each([
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/projects/", "Projects"],
  ["/projects/archive", "Archive"],
  ["/about", "About"],
  ["/about/story", "My brief story"],
  ["/about/dad", "Dad"],
  ["/about/more", "More chapters"],
  ["/nothing-here", "Page not found"],
  ...PROJECTS.map((project) => [`/projects/${project.id}`, project.name]),
])("%s opens %s", (path, name) => {
  open(path);
  expect(page()).toBe(name);
  expect(document.title).toContain(name === "Home" ? "Yudish" : name);
});

test("every project has a page that leads on to the next", () => {
  PROJECTS.forEach((project) => {
    const { unmount } = open(`/projects/${project.id}`);
    const next = nameAfter(project);
    const name = next === "Home" ? next : `Next, ${next}`;
    const shown = within(screen.getByRole("region"));
    expect(shown.getByRole("link", { name })).toBeInTheDocument();
    expect(
      shown.getByText(`Made in ${project.year} ${project.facts}`)
    ).toBeInTheDocument();
    expect(!!shown.queryByText("Archived project")).toBe(!!project.archived);
    expect(!!shown.queryByText("Academic project")).toBe(!!project.academic);
    unmount();
  });
});

test("the new projects are on the Projects page, and the others in the Archive", async () => {
  open("/projects");
  const shown = () => within(screen.getByRole("region"));
  CURRENT.forEach(({ name }) =>
    expect(shown().getByText(name)).toBeInTheDocument()
  );
  ARCHIVED.forEach(({ name }) => expect(shown().queryByText(name)).toBeNull());

  fireEvent.click(shown().getByText("Archive"));
  await waitFor(() => expect(page()).toBe("Archive"));
  expect(shown().getByText("Archive, 2021 to 2022")).toBeInTheDocument();
  ARCHIVED.forEach(({ name }) =>
    expect(shown().getByText(name)).toBeInTheDocument()
  );
  await waitFor(() =>
    expect(window.location.pathname).toBe("/projects/archive")
  );
});

test("pointing at the Archive says what is in it", () => {
  open("/projects");
  const shown = within(screen.getByRole("region"));
  fireEvent.focus(shown.getByText("Archive"));
  expect(
    shown.getByText("Nine older projects, from 2021 and 2022")
  ).toBeInTheDocument();
});

test("the home page features new projects", () => {
  open("/");
  const shown = within(screen.getByRole("region"));
  PROJECTS.filter((project) => project.featured).forEach((project) => {
    expect(project.archived).toBeFalsy();
    expect(shown.getByText(project.name)).toBeInTheDocument();
  });
});

test.each(PROJECTS.filter((project) => project.href))(
  "the page of $name links to it",
  ({ id, action = "", href }) => {
    open(`/projects/${id}`);
    const shown = within(screen.getByRole("region"));
    expect(shown.getByText(action)).toHaveAttribute("href", href);
  }
);

test("going through a window changes the address, and Back comes out again", async () => {
  open("/projects/archive");
  fireEvent.click(screen.getByText("Recipe App"));
  await waitFor(() => expect(page()).toBe("Recipe App"));
  await waitFor(() =>
    expect(window.location.pathname).toBe("/projects/recipe")
  );

  act(() => window.history.back());
  await waitFor(() => expect(page()).toBe("Archive"));
  expect(window.location.pathname).toBe("/projects/archive");
});

test("a wrong address has a window to every page, and its words stay as they are", async () => {
  open("/nothing-here");
  const shown = within(screen.getByRole("region"));
  expect(shown.getByRole("heading")).toHaveTextContent("404");
  const pile = within(shown.getByRole("group"));
  expect(pile.getAllByRole("link")).toHaveLength(PROJECTS.length + 9);

  const recipe = pile.getByRole("link", { name: "Recipe App" });
  fireEvent.focus(recipe);
  // Looking inside: its page is on screen as well, within the window.
  expect(screen.getAllByRole("region", { hidden: true })).toHaveLength(2);
  expect(shown.getByText("Or press a window to go in.")).toBeInTheDocument();

  fireEvent.click(recipe);
  await waitFor(() => expect(page()).toBe("Recipe App"));
  await waitFor(() =>
    expect(window.location.pathname).toBe("/projects/recipe")
  );
});

test("a live app opens inside its page, until you close it", async () => {
  open("/projects/calculator");
  expect(screen.queryByTitle("Calculator App")).toBeNull();
  fireEvent.click(screen.getByText("Use it here"));
  expect(screen.getByTitle("Calculator App")).toHaveAttribute(
    "src",
    "https://calculator-react-jet.vercel.app/"
  );

  fireEvent.keyDown(window, { key: "Escape" });
  await waitFor(() => expect(page()).toBe("Archive"));
  fireEvent.click(screen.getByText("Calculator App"));
  await waitFor(() => expect(page()).toBe("Calculator App"));
  expect(screen.getByTitle("Calculator App")).toBeInTheDocument();

  fireEvent.click(screen.getByText("Close it"));
  expect(screen.queryByTitle("Calculator App")).toBeNull();
});

test("an app that sleeps only opens once it is awake", () => {
  open("/projects/whiteboard");
  fireEvent.click(screen.getByText("Use it here"));
  expect(
    screen.getByText("Waking it up. This can take a minute.")
  ).toBeInTheDocument();
  expect(screen.queryByTitle("Whiteboard App")).toBeNull();
});

test("the picture you picked is still there when you come back", async () => {
  open("/projects/mad-wizard");
  const shows = "The map, with houses, a windmill and a castle";
  fireEvent.click(screen.getByText("Map"));
  expect(screen.getByLabelText(shows)).toBeInTheDocument();

  fireEvent.keyDown(window, { key: "Escape" });
  await waitFor(() => expect(page()).toBe("Archive"));
  fireEvent.click(screen.getByText("Mad Wizard"));
  await waitFor(() => expect(page()).toBe("Mad Wizard"));
  expect(screen.getByLabelText(shows)).toBeInTheDocument();
});

test("a task you add in the Tracker App is still there when you come back", async () => {
  open("/projects/tracker");
  fireEvent.click(screen.getByText("Tasks"));
  fireEvent.click(screen.getByLabelText("Add a task"));
  const dialog = within(screen.getByRole("dialog"));
  fireEvent.click(dialog.getByText("Add"));
  expect(screen.getByText("Fill in required fields")).toBeInTheDocument();
  fireEvent.change(dialog.getByLabelText("TASK NAME"), {
    target: { value: "Water the plants" },
  });
  fireEvent.change(dialog.getByLabelText("DESCRIPTION"), {
    target: { value: "All of them" },
  });
  fireEvent.click(dialog.getByText("Add"));
  expect(screen.queryByRole("dialog")).toBeNull();

  fireEvent.keyDown(window, { key: "Escape" });
  await waitFor(() => expect(page()).toBe("Archive"));
  fireEvent.click(screen.getByText("Tracker App"));
  await waitFor(() => expect(page()).toBe("Tracker App"));
  expect(screen.getByText("Water the plants")).toBeInTheDocument();
});

test("the thumbnails open the screens of a phone", () => {
  open("/projects/recipe");
  const [thumbnails] = screen.getAllByRole("group", { name: "Screens" });
  fireEvent.click(within(thumbnails).getByText("Search"));
  const search = screen.getByLabelText("Search for Recipe");
  fireEvent.change(search, { target: { value: "chicken" } });
  // The laptop on the home page has a Search of its own.
  const form = search.closest("form") as HTMLElement;
  fireEvent.click(within(form).getByLabelText("Search"));
  expect(screen.getByText("Chicken Paprikash")).toBeInTheDocument();
  expect(screen.queryByText("Fish Tikka Kebab Recipe")).toBeNull();
});

test("shares you buy in the Trading App end up in its portfolio", () => {
  open("/projects/trading");
  const input = screen.getByLabelText("Shares to buy");
  fireEvent.change(input, { target: { value: "2" } });
  fireEvent.click(screen.getByText("Buy"));
  fireEvent.click(screen.getByText("PORTFOLIO"));
  expect(screen.getByRole("row", { name: /^TSLA 2 / })).toBeInTheDocument();
});

describe("the downloads", () => {
  const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";
  const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X)";
  const ANDROID = "Mozilla/5.0 (Linux; Android 10; K)";

  const visitFrom = (userAgent: string, touch = 0) => {
    jest.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
    Object.defineProperty(navigator, "maxTouchPoints", {
      value: touch,
      configurable: true,
    });
  };
  const fileOf = (id: string, system: System) =>
    PROJECTS.find((project) => project.id === id)?.downloads?.files[system]
      ?.href;

  beforeEach(() => {
    // jsdom cannot follow a link to another site.
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  test("a desk app is offered for your own system, and then the others", () => {
    visitFrom(MAC);
    open("/projects/murmur");
    expect(screen.getByText("Download for Mac")).toHaveAttribute(
      "href",
      fileOf("murmur", "mac")
    );
    expect(screen.queryByText("Your download has started")).toBeNull();

    fireEvent.click(screen.getByText("Linux"));
    expect(screen.getByText("Download for Linux")).toHaveAttribute(
      "href",
      fileOf("murmur", "linux")
    );
    expect(screen.getByText("Your download has started")).toBeInTheDocument();
    expect(
      screen.getByText(/allow it to run as a program/)
    ).toBeInTheDocument();
  });

  test("how to open it is still there when you come back", async () => {
    visitFrom(MAC);
    open("/projects/murmur");
    fireEvent.click(screen.getByText("Download for Mac"));
    expect(screen.getByText("Press Open Anyway.")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(page()).toBe("Projects"));
    fireEvent.click(screen.getByText("Murmur"));
    await waitFor(() => expect(page()).toBe("Murmur"));
    expect(screen.getByText("Press Open Anyway.")).toBeInTheDocument();
  });

  test("a phone app has a code to scan on a computer", () => {
    visitFrom(MAC);
    open("/projects/inner-weather");
    expect(screen.getByAltText(/^A code to scan/)).toHaveAttribute(
      "src",
      "/images/scans/inner-weather.svg"
    );
    expect(screen.queryByText("Download for Android")).toBeNull();
    fireEvent.click(screen.getByText("Download the file here instead"));
    expect(screen.getByText("Then, on your phone:")).toBeInTheDocument();
  });

  test("a phone app is a press away on Android", () => {
    visitFrom(ANDROID, 5);
    open("/projects/network-map");
    expect(screen.queryByAltText(/^A code to scan/)).toBeNull();
    expect(screen.getByText("Download for Android")).toHaveAttribute(
      "href",
      fileOf("network-map", "android")
    );
  });

  test.each([
    ["iPhone", IPHONE],
    ["iPad", MAC],
  ])("an %s is told that it cannot install one", (device, userAgent) => {
    visitFrom(userAgent, 5);
    open("/projects/inner-weather");
    expect(
      screen.getByText(
        `Inner Weather is an Android app, so it can't be installed on an ${device}.`
      )
    ).toBeInTheDocument();
    expect(screen.queryByText(/^Download/)).toBeNull();
  });

  test("a desk app sends you to your computer", () => {
    visitFrom(IPHONE, 5);
    open("/projects/murmur");
    expect(
      screen.getByText(
        "Murmur runs on Mac and Linux. Open this page on your computer to download it."
      )
    ).toBeInTheDocument();
    const share = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });
    fireEvent.click(screen.getByText("Share this page"));
    expect(share).toHaveBeenCalledWith({
      title: "Murmur",
      url: "http://localhost/projects/murmur",
    });
  });
});

test("every phone app has a code to scan", () => {
  const without = PROJECTS.filter(
    ({ downloads }) => downloads?.files.android && !downloads.scan
  );
  expect(without).toEqual([]);
});

describe("on a phone", () => {
  const { innerWidth, innerHeight } = window;

  beforeEach(() => {
    window.innerWidth = 390;
    window.innerHeight = 844;
    // What the browser does with a dialog, which jsdom leaves out.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    };
  });

  afterEach(() => {
    window.innerWidth = innerWidth;
    window.innerHeight = innerHeight;
  });

  test("a project also has the next page at its end", () => {
    PROJECTS.forEach((project) => {
      const { unmount } = open(`/projects/${project.id}`);
      const next = nameAfter(project);
      // The other one is beside the name of the project.
      const windows = screen.getAllByRole("link", { name: `Next, ${next}` });
      expect(windows).toHaveLength(next === "Home" ? 1 : 2);
      unmount();
    });
  });

  test("scrolling stays on the page, and Escape leaves it", async () => {
    open("/projects/recipe");
    fireEvent.wheel(screen.getByRole("region"), { deltaY: -900 });
    fireEvent.keyDown(document.body, { key: "PageUp" });
    expect(page()).toBe("Recipe App");

    fireEvent.keyDown(document.body, { key: "Escape" });
    await waitFor(() => expect(page()).toBe("Archive"));
  });

  test("a window of the Tracker App opens over the screen, and is in use", () => {
    open("/projects/tracker");
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(
      screen.getByLabelText("Open Projects across the whole screen")
    );
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByText("Create Project")).toBeInTheDocument();
    fireEvent.click(dialog.getByRole("button", { name: "Tasks" }));
    expect(dialog.queryByText("Create Project")).toBeNull();
    expect(dialog.getByText("C++ library")).toBeInTheDocument();

    // It does not take the page along.
    fireEvent.keyDown(dialog.getByText("C++ library"), { key: "Escape" });
    fireEvent.click(dialog.getByLabelText("Close"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(page()).toBe("Tracker App");
  });

  test("every picture of a game is there", () => {
    open("/projects/mad-wizard");
    const { screens } = PROJECTS.find(({ id }) => id === "mad-wizard")!;
    screens?.list.forEach(({ name, shows }) => {
      expect(screen.getByRole("img", { name: shows })).toBeInTheDocument();
      expect(screen.getByText(name)).toBeInTheDocument();
    });
  });
});

describe("the laptop on the home page", () => {
  const NAME = /^The laptop\. Press it to use it/;

  test("opens, works, and is left again", async () => {
    window.localStorage.clear();
    open("/");
    fireEvent.click(screen.getByRole("button", { name: NAME }));
    const laptop = within(
      await screen.findByRole("application", { name: "The laptop" })
    );
    // The page behind it is out of reach.
    expect(screen.queryByRole("region", { name: "Home" })).toBeNull();

    await waitFor(() =>
      expect(laptop.getByRole("button", { name: "Notes" })).toBeVisible()
    );
    fireEvent.click(laptop.getByRole("button", { name: "Notes" }));
    const note = await laptop.findByRole("textbox", { name: "Welcome.txt" });
    expect((note as HTMLTextAreaElement).value).toMatch(/^Hello!/);
    fireEvent.change(note, { target: { value: "I was here" } });
    expect(laptop.getByRole("button", { name: "Notes, open" })).toBeVisible();

    fireEvent.click(
      screen.getByRole("button", { name: "Back, leave the laptop" })
    );
    await waitFor(() => expect(page()).toBe("Home"));
    expect(screen.queryByRole("application")).toBeNull();
    expect(screen.getByRole("button", { name: NAME })).toHaveFocus();

    // It is as you left it.
    act(() => window.history.forward());
    expect(
      await screen.findByRole("textbox", { name: "Welcome.txt" })
    ).toHaveValue("I was here");
    act(() => window.history.back());
    await waitFor(() => expect(page()).toBe("Home"));
  });

  test("turns around with the arrow keys", () => {
    open("/");
    const laptop = screen.getByRole("button", { name: NAME });
    fireEvent.keyDown(laptop, { key: "ArrowRight" });
    expect(screen.queryByRole("application")).toBeNull();
  });
});
