import React from "react";
// Components
import CompanyFacts from "./CompanyFacts";
import CompanyHead from "./CompanyHead";
import PriceChart from "./PriceChart";
import Search from "./Search";
// Data
import { COINS, CURRENCIES, priceOf } from "./shares";
import { useTrading } from "./state";

// As [name, trading days].
const SPANS: [string, number][] = [
  ["5 DAYS", 5],
  ["1 MONTH", 21],
  ["3 MONTHS", 63],
  ["6 MONTHS", 126],
  ["1 YEAR", 252],
];

interface RatesProps {
  title: string;
  className: string;
  rates: [string, string][];
}

const Rates = ({ title, className, rates }: RatesProps) => (
  <div className={`trading-rates panel ${className}`}>
    <div className="blue">{title}</div>
    {rates.map(([name, rate]) => (
      <div key={name}>
        <span>{name}</span>
        {rate}
      </div>
    ))}
  </div>
);

const Info = () => {
  const { state, change, open } = useTrading();
  const { ticker, days } = state;

  return (
    <div className="trading-page trading-info">
      <Search />

      <div className="trading-main panel">
        <CompanyHead ticker={ticker} price={priceOf(ticker)}>
          <button
            type="button"
            className="company-more company-buy"
            onClick={() => open("dashboard")}
          >
            Buy
          </button>
        </CompanyHead>
        <div className="trading-chart">
          <div>
            <PriceChart ticker={ticker} days={days} width={614} />
          </div>
          <div className="trading-spans">
            {SPANS.map(([name, span]) => (
              <button
                key={name}
                type="button"
                aria-pressed={span === days}
                className="blue"
                onClick={() => change({ days: span })}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="trading-profile">
          <div className="trading-facts">
            <CompanyFacts ticker={ticker} />
          </div>
          <div>
            <div className="trading-news">No latest news available.</div>
          </div>
        </div>
      </div>

      <Rates
        title="Currencies"
        className="trading-currencies"
        rates={CURRENCIES}
      />
      <Rates title="Cryptocurrencies" className="trading-coins" rates={COINS} />
    </div>
  );
};

export default Info;
