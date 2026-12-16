import React from "react";
// Context
import { useSite } from "../../contexts/SiteContext";
// Lib
import { pathOf } from "../../lib/routes";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  /** Zoom through this page's own window, rather than finding the way there. */
  through?: boolean;
};

/** A link to a page of the site. Opening it in a new tab works as usual. */
const PageLink = ({ to, through, children, ...rest }: Props) => {
  const { enter, goTo } = useSite();

  return (
    <a
      href={pathOf(to)}
      draggable={false}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        if (through) enter(to);
        else goTo(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
};

export default PageLink;
