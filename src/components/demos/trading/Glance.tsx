import React from "react";
// Data
import { Account, totals } from "./account";

const COLORS = { gain: "#3459B6", balance: "#A6ACBB", invested: "#35497A" };
const RADIUS = 57;
const AROUND = 2 * Math.PI * RADIUS;
// Between two parts of the ring.
const GAP = 2;

// Where the money of an account is, as a ring and in numbers.
const Glance = ({ account }: { account: Account }) => {
  const { total, gain, balance, invested } = totals(account);
  const parts = [
    { color: COLORS.gain, size: Math.abs(gain) },
    { color: COLORS.balance, size: balance },
    { color: COLORS.invested, size: invested },
  ].filter(({ size }) => size > 0);
  const all = parts.reduce((sum, { size }) => sum + size, 0);

  let turned = 0;
  const ring = parts.map(({ color, size }) => {
    const length = (size / all) * AROUND;
    const part = {
      color,
      length: parts.length > 1 ? Math.max(0, length - GAP) : length,
      start: turned,
    };
    turned += length;
    return part;
  });

  return (
    <div className="glance panel">
      <div className="blue">Glance</div>
      <svg
        role="img"
        aria-label={`Gain or loss ${gain} dollars, balance ${balance} dollars, invested ${invested} dollars`}
        viewBox="0 0 206 206"
        fontFamily="Helvetica, Arial, sans-serif"
        fontSize="12"
        fill="#666666"
      >
        <path d="M8 7h40v12H8z" fill={COLORS.gain} />
        <text x="54" y="17">
          Gain / Loss
        </text>
        <path d="M122 7h26v12h-26z" fill={COLORS.balance} />
        <text x="154" y="17">
          Balance
        </text>
        <path d="M54 29h40v12H54z" fill={COLORS.invested} />
        <text x="100" y="39">
          Invested
        </text>
        <g fill="none" strokeWidth="38" transform="rotate(-90 103 126)">
          {ring.map(({ color, length, start }) => (
            <circle
              key={color}
              cx="103"
              cy="126"
              r={RADIUS}
              stroke={color}
              strokeDasharray={`${length} ${AROUND}`}
              strokeDashoffset={-start}
            />
          ))}
        </g>
      </svg>
      <div className="glance-numbers">
        <div>
          Total value: <b>${total}</b>
        </div>
        <div>
          Gain / Loss: <span style={{ color: COLORS.gain }}>${gain}</span>
        </div>
        <div>
          Balance: <span style={{ color: COLORS.balance }}>${balance}</span>
        </div>
        <div>
          Invested: <span style={{ color: COLORS.invested }}>${invested}</span>
        </div>
      </div>
    </div>
  );
};

export default Glance;
