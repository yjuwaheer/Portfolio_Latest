import React, { useState } from "react";
// Components
import Sideways from "./Sideways";
import Icon from "../site/Icon";
// Context
import { Pretend } from "../../contexts/MemoryContext";
import { useSite } from "../../contexts/SiteContext";
// Lib
import { BORDER } from "../../lib/layout";
// Styles
import "./demos.css";

const EXPAND = "M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5";

interface Props<T> {
  // The name under which the app is remembered.
  app: string;
  // What the app has to remember to be on each of its pages.
  pages: { title: string; at: T }[];
  // The size of its window at its real size.
  width: number;
  height: number;
  className: string;
  style?: React.CSSProperties;
  onOpen: (at: T) => void;
  children: React.ReactNode;
}

/**
 * An app made for a desk, on a phone: all its pages one below the other, as whole
 * windows. They are too small to use there, so pressing one opens it sideways.
 */
const DeskWindows = <T extends object>({
  app,
  pages,
  width,
  height,
  className,
  style,
  onOpen,
  children,
}: Props<T>) => {
  const { across } = useSite().layout;
  const [opened, setOpened] = useState("");
  const scale = (across - BORDER) / width;

  return (
    <div className="flex flex-col gap-[22px]">
      {pages.map(({ title, at }) => (
        <div key={title} className="relative">
          <div
            aria-hidden="true"
            inert=""
            className="app-frame app-frame-small"
            style={{ height: height * scale + BORDER }}
          >
            <div
              className={`app-view ${className}`}
              style={{
                width,
                height,
                transform: `scale(${scale})`,
                ...style,
              }}
            >
              <Pretend value={{ [app]: at }}>{children}</Pretend>
            </div>
          </div>
          <p className="caption">
            {title}
            <Icon path={EXPAND} className="h-[22px] w-[22px]" />
          </p>
          <button
            type="button"
            aria-label={`Open ${title} across the whole screen`}
            className="absolute inset-0"
            onClick={() => {
              onOpen(at);
              setOpened(title);
            }}
          />
        </div>
      ))}
      {opened && (
        <Sideways
          label={opened}
          width={width}
          className={className}
          style={style}
          onClose={() => setOpened("")}
        >
          {children}
        </Sideways>
      )}
    </div>
  );
};

export default DeskWindows;
