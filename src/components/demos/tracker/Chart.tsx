import React from "react";

const HEIGHT = 296;
// Around the bars. The names of the colours go on the right.
const MARGIN = { top: 50, right: 130, bottom: 50, left: 60 };
// How much of the room stays free, next to each bar and at the end.
const FREE = 0.3;

const BARS = [
  { name: "Todo", color: "#93C5FD", dots: "#3B82F6", ink: "#1D5FBF" },
  { name: "In Progress", color: "#FCD34D", dots: "#F59E0B", ink: "#8A5A06" },
  { name: "Done", color: "#6EE7B7", dots: "#10B981", ink: "#0B6B4B" },
];

// The numbers beside the bars: about ten of them, at round steps.
const marksUpTo = (most: number) => {
  const step =
    [
      [1, 0.1],
      [2, 0.2],
      [5, 0.5],
      [10, 1],
      [20, 2],
    ].find(([until]) => most <= until)?.[1] || Math.ceil(most / 10);

  return Array.from(
    { length: Math.round(most / step) + 1 },
    (_, index) => Math.round(index * step * 10) / 10
  );
};

// A thin line is sharpest halfway between two pixels.
const sharp = (at: number) => Math.round(at) + 0.5;

interface Props {
  name: string;
  // How many to do, in progress and done.
  counts: number[];
  width: number;
}

// Draws the bars the way the chart library of the app does.
const Chart = ({ name, counts, width }: Props) => {
  const inner = {
    width: width - MARGIN.left - MARGIN.right,
    height: HEIGHT - MARGIN.top - MARGIN.bottom,
  };
  const bottom = MARGIN.top + inner.height;
  const most = Math.max(1, ...counts);
  const step = inner.width / (BARS.length + FREE);
  const thick = step * (1 - FREE);
  const toY = (value: number) => bottom - (value / most) * inner.height;
  const marks = marksUpTo(most);
  const id = name.toLowerCase();

  const bars = BARS.map((bar, index) => {
    const left = MARGIN.left + step * (FREE + index);
    const top = toY(counts[index]);
    return {
      ...bar,
      left,
      middle: left + thick / 2,
      top,
      height: bottom - top,
      count: counts[index],
      pattern: `${id}-dots-${index}`,
    };
  });

  return (
    <svg
      role="img"
      aria-label={`${id} by status: ${counts[0]} to do, ${counts[1]} in progress, ${counts[2]} done`}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      width={width}
      height={HEIGHT}
      fontFamily="sans-serif"
      fontSize="11"
      fill="#333333"
      className="max-w-full"
    >
      <defs>
        {bars.map(({ pattern, color, dots }) => (
          <pattern
            key={pattern}
            id={pattern}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
          >
            <rect width="5" height="5" fill={color} />
            <circle cx="1.5" cy="1.5" r="1.5" fill={dots} />
            <circle cx="4" cy="4" r="1.5" fill={dots} />
          </pattern>
        ))}
      </defs>

      <path
        stroke="#DDDDDD"
        d={marks
          .map((mark) => `M${MARGIN.left} ${sharp(toY(mark))}h${inner.width}`)
          .join("")}
      />
      <path
        stroke="#777777"
        d={[
          ...marks.map((mark) => `M${MARGIN.left - 5} ${sharp(toY(mark))}h5`),
          ...bars.map(({ middle }) => `M${sharp(middle)} ${bottom}v5`),
        ].join("")}
      />
      {marks.map((mark) => (
        <text
          key={mark}
          x={MARGIN.left - 10}
          y={toY(mark)}
          textAnchor="end"
          dominantBaseline="central"
        >
          {mark}
        </text>
      ))}

      {bars.map((bar) => (
        <React.Fragment key={bar.name}>
          <rect
            x={bar.left}
            y={bar.top}
            width={thick}
            height={bar.height}
            fill={`url(#${bar.pattern})`}
          />
          {bar.count > 0 && (
            <text
              x={bar.middle}
              y={bar.top + bar.height / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fill={bar.ink}
            >
              {bar.count}
            </text>
          )}
          <text x={bar.middle} y={bottom + 15} textAnchor="middle">
            {bar.name}
          </text>
        </React.Fragment>
      ))}

      {[...bars].reverse().map((bar, index) => (
        <g key={bar.name} opacity="0.85">
          <rect
            x={width - MARGIN.right + 20}
            y={bottom - 64 + index * 22}
            width="20"
            height="20"
            fill={bar.color}
          />
          <text
            x={width - MARGIN.right + 48}
            y={bottom - 54 + index * 22}
            dominantBaseline="central"
          >
            {bar.name}
          </text>
        </g>
      ))}

      <text
        x={MARGIN.left + inner.width / 2}
        y={bottom + 36}
        textAnchor="middle"
        fontSize="12"
      >
        STATUS
      </text>
      <text
        transform={`translate(20 ${HEIGHT / 2}) rotate(-90)`}
        textAnchor="middle"
        fontSize="12"
      >
        {name}
      </text>
    </svg>
  );
};

export default Chart;
