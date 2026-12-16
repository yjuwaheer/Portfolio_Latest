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

/** The name of the page that fills the screen. The others are hidden. */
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
    expect(shown.getByText(project.action)).toHaveAttribute(
      "href",
      project.href
    );
    unmount();
  });
});

test("going through a window changes the address, and Back comes out again", async () => {
  open("/projects");
  fireEvent.click(screen.getByText("Recipe App"));
  await waitFor(() => expect(page()).toBe("Recipe App"));
  await waitFor(() => expect(window.location.pathname).toBe("/projects/recipe"));

  act(() => window.history.back());
  await waitFor(() => expect(page()).toBe("Projects"));
  expect(window.location.pathname).toBe("/projects");
});

test("a sum is still there when you come back to the calculator", async () => {
  open("/projects/calculator");
  ["4", "2"].forEach((key) => fireEvent.click(screen.getByText(key)));
  expect(screen.getByRole("status")).toHaveTextContent("42");

  fireEvent.keyDown(window, { key: "Escape" });
  await waitFor(() => expect(page()).toBe("Projects"));
  fireEvent.click(screen.getByText("Calculator App"));
  await waitFor(() => expect(page()).toBe("Calculator App"));
  expect(screen.getByRole("status")).toHaveTextContent("42");
});
