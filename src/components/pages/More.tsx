import React from "react";
// Components
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";

const More = () => (
  <div className="flex flex-1 flex-col justify-center">
    <p
      className="display leading-[0.99]"
      style={{ fontSize: useSite().layout.dad }}
    >
      More chapters waiting to be{" "}
      <span className="whitespace-nowrap">
        written
        <Window to="projects" main />
        <Window to="home" />
      </span>
    </p>
  </div>
);

export default More;
