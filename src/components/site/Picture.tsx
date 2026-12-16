import React from "react";
// Data
import { WindowLook } from "../../data/windows";
// Components
import Icon from "./Icon";

/** What a window shows: a picture or an icon, filling the circle around it. */
const Picture = ({ look, color }: { look: WindowLook; color?: string }) => {
  const { icon, picture, backdrop } = look;

  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full bg-no-repeat text-ink"
      style={{
        backgroundColor: color,
        backgroundImage: picture ? `url(${picture.image})` : backdrop,
        backgroundSize: picture?.size,
        backgroundPosition: picture?.position,
      }}
    >
      {icon && <Icon path={icon} className="h-[58%] w-[58%]" weight={2.4} />}
    </span>
  );
};

export default Picture;
