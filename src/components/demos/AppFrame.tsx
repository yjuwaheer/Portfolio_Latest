import React from "react";
// Context
import { useSite } from "../../contexts/SiteContext";
// Styles
import "./demos.css";

interface Props {
  // How large the app is drawn, next to its real size.
  scale: number;
  // How wide its window is at its real size. Leave it out to fill the frame.
  width?: number;
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

// A window made for a desk, scaled to fit the page. On a phone you drag it sideways.
const AppFrame = ({ scale, width, className, style, children }: Props) => {
  const { wide } = useSite().layout;

  return (
    <div className="app-frame" data-own-scroll={wide ? undefined : "across"}>
      <div
        className={`app-view ${className}`}
        style={{
          width: width || `calc(100% / ${scale})`,
          height: `calc(100% / ${scale})`,
          transform: `scale(${scale})`,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default AppFrame;
