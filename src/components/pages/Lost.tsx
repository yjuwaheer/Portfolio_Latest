import React from "react";
// Components
import PageLink from "../site/PageLink";
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";

const Lost = () => (
  <div className="flex flex-1 flex-col items-start justify-center gap-[12px]">
    <h1
      className="display leading-[0.84]"
      style={{ fontSize: useSite().layout.lost }}
    >
      404
      <Window to="home" main />
    </h1>
    <p className="display mt-[14px] text-[38px] leading-[1.15]">
      Oops! Something went wrong
    </p>
    <p className="copy leading-[1.45]">Don't worry, click the Home button.</p>
    <PageLink to="home" className="button">
      Home
    </PageLink>
  </div>
);

export default Lost;
