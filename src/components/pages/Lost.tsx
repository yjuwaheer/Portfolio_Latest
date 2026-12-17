import React, { useMemo } from "react";
// Components
import PageLink from "../site/PageLink";
import Pile from "./Pile";
// Context
import { useSite } from "../../contexts/SiteContext";
// Lib
import { prefersLessMotion } from "../../lib/motion";
import { getPile } from "../../lib/pile";

interface Props {
  // This page fills the screen, and the camera stands still.
  active: boolean;
}

const Lost = ({ active }: Props) => {
  const site = useSite();
  const { layout } = site;
  const { width, height, wide } = layout;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pile = useMemo(() => getPile(layout), [width, height]);
  const still = useMemo(prefersLessMotion, []);

  return (
    <>
      <div className="flex flex-col items-start gap-[12px] wide:pt-[14px]">
        <p className="display text-[38px] leading-[1.15]">
          Oops! Something went wrong
        </p>
        <p className="copy leading-[1.45]">
          Don't worry, click the Home button.
        </p>
        <div className="flex flex-wrap items-center gap-x-[22px] gap-y-[12px]">
          <PageLink to="home" className="button">
            Home
          </PageLink>
          <p className="copy font-bold leading-[1.45]">
            Or press a window to go in.
            {wide && !still && " You can throw them, too."}
          </p>
        </div>
      </div>
      <Pile site={site} pile={pile} still={still} active={active} />
    </>
  );
};

export default Lost;
