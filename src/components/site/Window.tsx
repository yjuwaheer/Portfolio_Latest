import React from "react";
// Components
import PageLink from "./PageLink";
import Picture from "./Picture";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { colorOf, lookOf } from "../../data/windows";
// Lib
import { titleOf } from "../../lib/routes";

interface Props {
  to: string;
  label?: string;
  /** The way onwards: where scrolling leads from this page. */
  main?: boolean;
  /** Sits on the i in Yudish, as its dot. */
  dot?: boolean;
  /** When you point at it. */
  onLook?: () => void;
}

/**
 * A full stop you can look through. Point at it to see the page inside, and
 * press it to zoom in.
 */
const Window = ({ to, label = titleOf(to), main, dot, onLook }: Props) => {
  const { peek, unpeek } = useSite();

  const look = () => {
    onLook?.();
    peek(to);
  };

  return (
    <PageLink
      to={to}
      through
      data-to={to}
      data-main={main ? "" : undefined}
      aria-label={label}
      className={`window ${dot ? "window-dot" : ""}`}
      style={{ backgroundColor: colorOf(to) }}
      onPointerEnter={look}
      onPointerLeave={unpeek}
      onFocus={look}
      onBlur={unpeek}
    >
      <Picture look={lookOf(to)} />
    </PageLink>
  );
};

export default Window;
