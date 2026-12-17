import React from "react";
// Components
import PageLink from "./PageLink";
import Window from "./Window";
// Lib
import { titleOf } from "../../lib/routes";

// The way on, at the end of a page that scrolls.
const Next = ({ to }: { to: string }) => (
  <div className="mt-auto pt-[36px]">
    <p className="text-[17px] font-bold">Next</p>
    <p className="display whitespace-nowrap text-[42px] leading-[1.2]">
      <PageLink to={to} className="name-link">
        {titleOf(to)}
      </PageLink>
      <Window to={to} label={`Next, ${titleOf(to)}`} />
    </p>
  </div>
);

export default Next;
