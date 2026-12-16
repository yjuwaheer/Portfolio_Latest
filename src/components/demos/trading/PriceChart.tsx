import React from "react";
// Data
import { Day, pricesOf } from "./shares";

const HEIGHT = 367;
const MARGIN = { top: 34, right: 10, bottom: 28, left: 56 };
const UP = "#33AE5B";
const DOWN = "#FF4734";

// The next round number: 1, 2, 5 or 10 times some power of ten.
const roundUp = (size: number) => {
  const power = 10 ** Math.floor(Math.log10(size));
  return power * ([1, 2, 5].find((times) => times * power >= size) || 10);
};

interface Props {
  ticker: string;
  // How many of the last trading days to show.
  days: number;
  width: number;
}

// A candle for every day: green when the price went up, red when it went down.
const PriceChart = ({ ticker, days, width }: Props) => {
  const list = pricesOf(ticker).slice(-days);
  const highest = Math.max(...list.map(({ high }) => high));
  const lowest = Math.min(...list.map(({ low }) => low));
  const step = roundUp((highest - lowest) / 5);
  const from = Math.floor(lowest / step) * step;
  const to = Math.ceil(highest / step) * step;

  const right = width - MARGIN.right;
  const inner = {
    width: right - MARGIN.left,
    height: HEIGHT - MARGIN.top - MARGIN.bottom,
  };
  const across = inner.width / days;
  const thick = Math.max(1.5, Math.min(46, across * 0.62));
  const toX = (index: number) => MARGIN.left + (index + 0.5) * across;
  const toY = (price: number) =>
    MARGIN.top + ((to - price) / (to - from)) * inner.height;

  const marks = Array.from(
    { length: Math.round((to - from) / step) + 1 },
    (_, index) => from + index * step
  );
  // About five dates fit below the candles.
  const every = Math.ceil(days / 5);
  const first = days > 5 ? Math.floor(every / 2) : 0;

  const candles = (up: boolean) =>
    list
      .map(({ open, close }: Day, index) => {
        const wentUp = close >= open;
        if (wentUp !== up) return "";
        const top = toY(Math.max(open, close));
        const bottom = toY(Math.min(open, close)) + 0.8;
        return `M${toX(index) - thick / 2} ${top}h${thick}V${bottom}h${-thick}z`;
      })
      .join("");

  return (
    <svg
      role="img"
      aria-label={`${ticker}, sample prices over ${days} trading days, from ${lowest.toFixed(
        2
      )} to ${highest.toFixed(2)} dollars`}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      fontFamily="Arial, sans-serif"
      fontSize="12"
      fill="#555555"
      className="h-full w-full"
    >
      <path
        stroke="#E4E4E4"
        d={marks
          .map((mark) => `M${MARGIN.left} ${toY(mark)}H${right}`)
          .join("")}
      />
      {marks.map((mark) => (
        <text key={mark} x={MARGIN.left - 6} y={toY(mark) + 4} textAnchor="end">
          ${step < 1 ? mark.toFixed(2) : mark.toLocaleString("en-US")}
        </text>
      ))}
      {list.map(
        ({ date }, index) =>
          index % every === first && (
            <text
              key={index}
              x={toX(index)}
              y={HEIGHT - 10}
              textAnchor="middle"
            >
              {date.getMonth() + 1}/{date.getDate()}
            </text>
          )
      )}
      <path
        stroke="#555555"
        d={list
          .map(
            ({ high, low }, index) => `M${toX(index)} ${toY(high)}V${toY(low)}`
          )
          .join("")}
      />
      <path fill={UP} d={candles(true)} />
      <path fill={DOWN} d={candles(false)} />
      <rect x="62" y="12" width="12" height="12" fill={UP} />
      <text x="80" y="22" fill="#333333">
        {ticker}
      </text>
    </svg>
  );
};

export default PriceChart;
