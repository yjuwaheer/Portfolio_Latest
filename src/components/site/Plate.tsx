import React from "react";
// Components
import Footer from "./Footer";
import Header from "./Header";
import Picture from "./Picture";
import About from "../pages/About";
import Archive from "../pages/Archive";
import Dad from "../pages/Dad";
import Home from "../pages/Home";
import Lost from "../pages/Lost";
import More from "../pages/More";
import ProjectPage from "../pages/ProjectPage";
import Projects from "../pages/Projects";
import Story from "../pages/Story";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { findProject } from "../../data/projects";
import { findChapter } from "../../data/text";
import { colorOf, lookOf } from "../../data/windows";
// Lib
import { Stack, titleOf } from "../../lib/routes";

const PAGES: Record<string, React.ComponentType<{ active: boolean }>> = {
  home: Home,
  projects: Projects,
  archive: Archive,
  about: About,
  dad: Dad,
  more: More,
  lost: Lost,
};

const Page = ({ id, active }: { id: string; active: boolean }) => {
  const project = findProject(id);
  if (project) return <ProjectPage project={project} />;
  const chapter = findChapter(id);
  if (chapter) return <Story chapter={chapter} />;
  const Named = PAGES[id];
  return <Named active={active} />;
};

interface Props {
  id: string;
  index: number;
  // A page is a circle around the screen, so that it fits in a window.
  radius: number;
  // The page that fills the screen. The others are out of reach.
  active: boolean;
  // The pages you went through to get to this one, which comes last.
  stack: Stack;
  onOut: (index: number) => void;
}

// One page, as a circle the camera can move.
const Plate = ({ id, index, radius, active, stack, onOut }: Props) => {
  const { layout } = useSite();
  const { wide, width, height, padding } = layout;
  const color = colorOf(id);

  return (
    <section
      data-plate={index}
      tabIndex={-1}
      aria-label={titleOf(id)}
      aria-hidden={active ? undefined : true}
      inert={active ? undefined : ""}
      className="plate"
      style={
        {
          width: radius * 2,
          height: radius * 2,
          zIndex: index,
          "--page": color,
        } as React.CSSProperties
      }
    >
      <div
        className="face"
        style={{
          left: radius - width / 2,
          top: radius - height / 2,
          width,
          height,
          padding,
        }}
      >
        {!wide && <Header page={id} />}
        <Page id={id} active={active} />
        {!wide && id !== "lost" && (
          <Footer page={id} stack={stack} at={index} onOut={onOut} />
        )}
      </div>
      <span aria-hidden="true" className="cover">
        <Picture look={lookOf(id)} color={color} />
      </span>
    </section>
  );
};

export default Plate;
