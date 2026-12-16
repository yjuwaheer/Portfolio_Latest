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
import { PROJECTS } from "./data/projects";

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

test.each([
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/projects/", "Projects"],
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

test("every project has a page that leads on to the next, and the last one home", () => {
  PROJECTS.forEach((project, index) => {
    const { unmount } = open(`/projects/${project.id}`);
    const next = PROJECTS[index + 1];
    const name = next ? `Next, ${next.name}` : "Home";
    const shown = within(screen.getByRole("region"));
    expect(shown.getByRole("link", { name })).toBeInTheDocument();
    expect(shown.getByText(project.facts)).toBeInTheDocument();
    unmount();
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
  open("/projects");
  fireEvent.click(screen.getByText("Recipe App"));
  await waitFor(() => expect(page()).toBe("Recipe App"));
  await waitFor(() =>
    expect(window.location.pathname).toBe("/projects/recipe")
  );

  act(() => window.history.back());
  await waitFor(() => expect(page()).toBe("Projects"));
  expect(window.location.pathname).toBe("/projects");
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
  await waitFor(() => expect(page()).toBe("Projects"));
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
  await waitFor(() => expect(page()).toBe("Projects"));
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
  await waitFor(() => expect(page()).toBe("Projects"));
  fireEvent.click(screen.getByText("Tracker App"));
  await waitFor(() => expect(page()).toBe("Tracker App"));
  expect(screen.getByText("Water the plants")).toBeInTheDocument();
});

test("the thumbnails open the screens of a phone", () => {
  open("/projects/recipe");
  const [thumbnails] = screen.getAllByRole("group", { name: "Screens" });
  fireEvent.click(within(thumbnails).getByText("Search"));
  fireEvent.change(screen.getByLabelText("Search for Recipe"), {
    target: { value: "chicken" },
  });
  fireEvent.click(screen.getByLabelText("Search"));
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
