import React from "react";
// Styles
import "./demos.css";

interface Props {
  // How large the app is drawn, next to its real size.
  scale: number;
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

// A window made for a desk, scaled to fit the page.
const AppFrame = ({ scale, className, style, children }: Props) => (
  <div className="app-frame">
    <div
      className={`app-view ${className}`}
      style={{
        width: `calc(100% / ${scale})`,
        height: `calc(100% / ${scale})`,
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      {children}
    </div>
  </div>
);

export default AppFrame;
