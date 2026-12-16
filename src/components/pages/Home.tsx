import React from "react";
// Components
import Laptop from "../demos/Laptop";
import PageLink from "../site/PageLink";
import ResumeWindow from "../site/ResumeWindow";
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { PROJECTS } from "../../data/projects";
import { LINKS } from "../../data/site";

const Home = () => {
  const { layout, peek, unpeek } = useSite();

  return (
    <div className="flex flex-1 flex-col justify-between gap-[18px]">
      <h1
        aria-label="Hello, I'm Yudish, a software developer, based in St. John's, Newfoundland, Canada."
        className="display leading-[0.98]"
        style={{ fontSize: layout.hello }}
      >
        {layout.laptop.gaps.map((gap, index) => (
          <span key={index} className="float-right clear-right" style={gap} />
        ))}
        Hello, I'm Yud
        <span className="relative whitespace-nowrap">
          ı<Window to="about" dot />
        </span>
        sh, a software developer, based in{" "}
        <span className="whitespace-nowrap">
          St
          <ResumeWindow /> John's,
        </span>{" "}
        Newfoundland,{" "}
        <span className="whitespace-nowrap">
          Canada
          <Window to="projects" main />
        </span>
      </h1>

      <div
        className="flex flex-wrap items-end gap-x-[12px] gap-y-[18px] short:gap-y-[10px] wide:flex-nowrap wide:gap-x-[56px] wide:gap-y-[30px]"
        style={{ paddingRight: layout.laptop.beside }}
      >
        <div className="flex flex-[1_1_300px] flex-col items-start gap-[16px]">
          <p className="copy leading-[1.35]">
            I'm passionate about web development, and I'm always looking for
            opportunities to learn more.
          </p>
          <a href={LINKS.email} className="button">
            Let's Talk
          </a>
        </div>

        <div className="flex flex-[1_1_150px] flex-col items-start">
          <h2 className="mb-[4px] text-[19px] font-extrabold [font-stretch:75%]">
            Featured
          </h2>
          {PROJECTS.filter((project) => project.featured).map(
            ({ id, name }) => (
              <span
                key={id}
                className="display small-type whitespace-nowrap text-[25px] leading-[1.4] wide:text-[31px]"
              >
                <PageLink
                  to={id}
                  className="name-link"
                  onPointerEnter={() => peek(id)}
                  onPointerLeave={unpeek}
                >
                  {name}
                </PageLink>
                <Window to={id} />
              </span>
            )
          )}
          <PageLink
            to="projects"
            className="text-link underline decoration-2 underline-offset-[5px]"
          >
            See all projects
          </PageLink>
        </div>
      </div>

      <Laptop />
    </div>
  );
};

export default Home;
