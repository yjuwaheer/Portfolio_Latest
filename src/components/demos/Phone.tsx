import React from "react";
// Components
import Glyph from "./Glyph";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { GlyphName } from "../../data/glyphs";
// Lib
import useAppFonts from "../../lib/useAppFonts";
// Styles
import "./demos.css";
import "./phones.css";

const SIGNS = "M8 14L0 4.5Q8-2 16 4.5zM19 14L31 2v12zM37 3h2V1h4v2h2v12h-8z";

// The frame around the screen, on both sides together.
const SHELL = { wide: 22, phone: 8 };

export interface Tab {
  name: string;
  icon: GlyphName;
  // For the tab that is open, if its icon changes.
  openIcon?: GlyphName;
}

interface Props {
  className: string;
  // How wide the app's own screen is, in its own pixels.
  width: number;
  time: string;
  signColor: string;
  tabs: Tab[];
  // Only the icons of the tabs are drawn.
  bare?: boolean;
  shown: number;
  onTab: (index: number) => void;
  // The buttons of the phone itself, below the app.
  keys: React.ReactNode;
  children: React.ReactNode;
}

/**
 * An app made for a phone. On a wide screen it stands in a phone of its own, and
 * on a phone it needs none.
 */
const Phone = ({
  className,
  width,
  time,
  signColor,
  tabs,
  bare,
  shown,
  onTab,
  keys,
  children,
}: Props) => {
  const { wide, phone } = useSite().layout;
  useAppFonts();
  const scale = (phone - (wide ? SHELL.wide : SHELL.phone)) / width;

  return (
    <div className={wide ? "phone-shell" : "app-frame app-frame-phone"}>
      <div className="phone-glass">
        <div
          className={`app-view phone-screen ${className}`}
          style={{
            width: `calc(100% / ${scale})`,
            height: `calc(100% / ${scale})`,
            transform: `scale(${scale})`,
          }}
        >
          {wide && (
            <div className="phone-status">
              <span>{time}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 46 16"
                width="46"
                height="16"
                fill={signColor}
              >
                <path d={SIGNS} />
              </svg>
            </div>
          )}

          <div className="phone-body">{children}</div>

          <div className="phone-tabs">
            {tabs.map(({ name, icon, openIcon }, index) => (
              <button
                key={name}
                type="button"
                aria-label={bare ? name : undefined}
                aria-current={index === shown ? "page" : undefined}
                onClick={() => onTab(index)}
              >
                <Glyph name={(index === shown && openIcon) || icon} />
                {!bare && name}
              </button>
            ))}
          </div>

          {wide && (
            <div className="phone-keys" aria-hidden="true">
              {keys}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Phone;
