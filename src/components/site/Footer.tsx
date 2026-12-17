import React from "react";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { colorOf } from "../../data/windows";
// Lib
import { Stack, titleOf } from "../../lib/routes";

interface Props {
  page: string;
  // The pages you went through, the last one being where you are.
  stack: Stack;
  at: number;
  onOut: (index: number) => void;
}

// Stays in place on a wide screen. On a phone it is at the end of every page.
const Footer = ({ page, stack, at, onOut }: Props) => {
  const { wide, side } = useSite().layout;
  const crowded = stack.length > (wide ? 12 : 4);

  const help = () => {
    // It says so itself.
    if (page === "lost") return "";
    if (!wide) return stack.length > 1 ? "" : "Press a window, or the laptop.";
    return stack.length > 1
      ? "Scroll down to go deeper, up to come back out."
      : "Point at a window to look inside, press it to go in. Press the laptop to use it.";
  };

  return (
    <footer
      className="mt-[28px] mb-[22px] flex min-h-[44px] flex-none items-center justify-between gap-[20px] wide:absolute wide:inset-x-0 wide:bottom-0 wide:z-[90] wide:my-0 wide:min-h-[62px] wide:pt-[8px] wide:pb-[14px]"
      style={wide ? { paddingInline: side } : undefined}
    >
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
