import React from "react";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { colorOf } from "../../data/windows";
// Lib
import { Stack, titleOf } from "../../lib/routes";

interface Props {
  page: string;
  /** The pages you went through, the last one being where you are. */
  stack: Stack;
  at: number;
  onOut: (index: number) => void;
}

const Footer = ({ page, stack, at, onOut }: Props) => {
  const { wide } = useSite().layout;
  const crowded = stack.length > (wide ? 12 : 4);

  const help = () => {
    if (page === "lost") return "";
    if (stack.length > 1)
      return wide
        ? "Scroll down to go deeper, up to come back out."
        : "Swipe up or down.";
    return wide
      ? "Point at a window to look inside, press it to go in."
      : "Press a window, or swipe up.";
  };

  return (
    <footer className="absolute inset-x-0 bottom-0 z-[90] flex min-h-[62px] items-center justify-between gap-[20px] px-[20px] pt-[8px] pb-[14px] wide:px-[44px] roomy:px-[60px]">
      <div role="group" aria-label="Where you are" className="flex items-center">
        {stack.length > 1 &&
          stack.map((id, index) => {
            const here = index === at;
            const label = `${here ? "You are in" : "Back out to"} ${titleOf(
              id
            )}`;
            return (
              <button
                key={index}
                type="button"
                aria-label={label}
                title={label}
                onClick={() => !here && onOut(index)}
                className={`flex h-[44px] items-center justify-center ${
                  crowded ? "w-[24px]" : "w-[32px]"
                }`}
              >
                <span
                  className={`rounded-full shadow-[0_0_0_2.5px_#17151F] ${
                    here ? "h-[18px] w-[18px]" : "h-[9px] w-[9px]"
                  }`}
                  style={{ backgroundColor: colorOf(id) }}
                />
              </button>
            );
          })}
      </div>
      <p className="whitespace-nowrap text-[17px] font-bold">{help()}</p>
    </footer>
  );
};

export default Footer;
