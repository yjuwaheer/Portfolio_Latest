import React from "react";
// Components
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";

const About = () => {
  const { layout } = useSite();

  return (
    <div className="flex flex-1 flex-col justify-between gap-[20px]">
      <div className="flex flex-wrap items-center gap-x-[40px] gap-y-[14px]">
        <img
          src="/images/avatar.webp"
          alt="Drawing of Yudish in a cap"
          className="aspect-[288/242] flex-none object-contain"
          style={{ width: layout.avatar }}
        />
        <div>
          <h1
            className="display leading-none"
            style={{ fontSize: layout.hi }}
          >
            Hi, I'm Yudish
          </h1>
          <p className="copy mt-[10px] leading-[1.45]">
            Currently a Software Developer I
          </p>
          <p className="copy mt-[2px] font-bold leading-[1.45]">
            Developer, building apps
          </p>
        </div>
      </div>

      <p
        className="display leading-[0.93]"
        style={{ fontSize: layout.passionate }}
      >
        Passionate at crafting{" "}
        <span className="whitespace-nowrap">
          websites
          <Window to="story1" main />
        </span>
      </p>
    </div>
  );
};

export default About;
