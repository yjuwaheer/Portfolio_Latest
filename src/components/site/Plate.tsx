import React from "react";
// Components
import Picture from "./Picture";
import About from "../pages/About";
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
import { titleOf } from "../../lib/routes";

const PAGES: Record<string, React.ComponentType> = {
  home: Home,
  projects: Projects,
  about: About,
  dad: Dad,
  more: More,
  lost: Lost,
};

const Page = ({ id }: { id: string }) => {
  const project = findProject(id);
  if (project) return <ProjectPage project={project} />;
  const chapter = findChapter(id);
  if (chapter) return <Story chapter={chapter} />;
  const Named = PAGES[id];
  return <Named />;
};

interface Props {
  id: string;
  index: number;
  /** A page is a circle around the screen, so that it fits in a window. */
  radius: number;
  /** The page that fills the screen. The others are out of reach. */
  active: boolean;
}

/** One page, as a circle the camera can move. */
const Plate = ({ id, index, radius, active }: Props) => {
  const { layout } = useSite();
  const { width, height, padding } = layout;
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
        <Page id={id} />
      </div>
      <span aria-hidden="true" className="cover">
        <Picture look={lookOf(id)} color={color} />
      </span>
    </section>
  );
};

export default Plate;
