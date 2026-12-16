import React from "react";
// Components
import Calculator from "../demos/Calculator";
import Screens from "../demos/Screens";
import Whiteboard from "../demos/Whiteboard";
import Icon from "../site/Icon";
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { Project, projectAfter } from "../../data/projects";

const CAP = "M1 9l11-5 11 5-11 5zM6 12v5q6 4 12 0v-5M22 10v6";

const ProjectPage = ({ project }: { project: Project }) => {
  const { layout } = useSite();
  const { id, name, line, href, action, screens, demo, academic } = project;
  const next = projectAfter(id);
  // With nothing else to show, the words take the room.
  const bare = !screens && !demo;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[18px] wide:gap-[26px]">
      <h1
        className="display whitespace-nowrap leading-none"
        style={{ fontSize: layout.project(name) }}
      >
        {name}
        <Window
          to={next ? next.id : "home"}
          label={next ? `Next, ${next.name}` : "Home"}
          main
        />
      </h1>

      <div className="flex min-h-0 flex-1 flex-col gap-x-[12px] gap-y-[18px] short:gap-y-[10px] wide:flex-row wide:gap-x-[56px] wide:gap-y-[30px]">
        <div
          className={`flex flex-col items-start gap-[18px] ${
            bare ? "flex-initial" : "flex-none wide:flex-[0_0_300px]"
          }`}
        >
          <p
            className={`leading-[1.25] [text-wrap:pretty] ${
              bare ? "max-w-[24em] font-bold" : "copy"
            }`}
            style={bare ? { fontSize: layout.summary } : undefined}
          >
            {line}
          </p>
          {academic && (
            <p className="flex items-center gap-[10px] font-bold">
              <Icon path={CAP} className="h-[24px] w-[24px]" />
              Academic project
            </p>
          )}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="button"
          >
            {action}
          </a>
        </div>

        {screens && <Screens id={id} name={name} screens={screens} />}
        {demo === "calculator" && <Calculator />}
        {demo === "whiteboard" && <Whiteboard />}
      </div>
    </div>
  );
};

export default ProjectPage;
