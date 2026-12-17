import React, { useEffect, useRef } from "react";
// Components
import Icon from "../site/Icon";
// Context
import { useSite } from "../../contexts/SiteContext";
// Styles
import "./demos.css";

const CROSS = "M5 5l14 14M19 5L5 19";
// The strip beside the window, with the cross in it.
const STRIP = 52;

interface Props {
  label: string;
  // How wide the window is at its real size.
  width: number;
  className: string;
  style?: React.CSSProperties;
  onClose: () => void;
  children: React.ReactNode;
}

// A window made for a desk over the whole screen, along the longest side of it.
const Sideways = ({
  label,
  width,
  className,
  style,
  onClose,
  children,
}: Props) => {
  const { layout } = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const long = Math.max(layout.width, layout.height);
  const short = Math.min(layout.width, layout.height);
  const scale = (long - STRIP) / width;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className="sideways"
      onClose={onClose}
      // Escape only closes this window, and not the page as well.
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div
        tabIndex={-1}
        className="flex origin-top-left outline-none"
        style={{
          width: long,
          height: short,
          transform:
            layout.height > layout.width
              ? `translateX(${short}px) rotate(90deg)`
              : undefined,
        }}
      >
        <div className="relative flex-1 overflow-hidden">
          <div
            className={`app-view ${className}`}
            style={{
              width,
              height: short / scale,
              transform: `scale(${scale})`,
              ...style,
            }}
          >
            {children}
          </div>
        </div>
        <button
          type="button"
          aria-label="Close"
          className="flex items-start justify-center pt-[16px]"
          style={{ width: STRIP }}
          onClick={() => dialog.current?.close()}
        >
          <Icon path={CROSS} className="h-[24px] w-[24px]" />
        </button>
      </div>
    </dialog>
  );
};

export default Sideways;
