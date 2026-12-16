import React from "react";
// Components
import Window from "../site/Window";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { Chapter, Part } from "../../data/text";

const Words = ({ part }: { part: Part }) =>
  typeof part === "string" ? (
    <>{part}</>
  ) : (
    <a
      href={part.href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline"
    >
      {part.text}
    </a>
  );

const Story = ({ chapter }: { chapter: Chapter }) => {
  const { layout } = useSite();
  const { heading, parts, last, next } = chapter;

  return (
    <div className="flex flex-1 flex-col justify-center gap-[18px] wide:gap-[26px]">
      {heading && (
        <h1 className="display text-[26px] leading-[1.2]">{heading}</h1>
      )}
      <p
        className="small-type max-w-[30em] font-bold leading-[1.2] tracking-[-0.02em] [font-stretch:75%]"
        style={{ fontSize: layout.story }}
      >
        {parts.map((part, index) => (
          <Words key={index} part={part} />
        ))}
        <span className="whitespace-nowrap">
          <Words part={last} />
          <Window to={next} label="Keep reading" main />
        </span>
      </p>
    </div>
  );
};

export default Story;
