import React from "react";
// Components
import Glance from "./Glance";
// Data
import { valueOf } from "./account";
import { useTrading } from "./state";

// As [what it says, ticker].
const TRENDING = [
  ["AMZN", "AMZN"],
  ["ATT", "T"],
  ["FB", "FB"],
];

const Portfolio = () => {
  const { state, change, open } = useTrading();
  const { account } = state;

  return (
    <div className="trading-page trading-portfolio">
      <div className="trending panel">TRENDING:</div>
      <div className="trending-shares">
        {TRENDING.map(([name, ticker]) => (
          <button
            key={ticker}
            type="button"
            onClick={() => open("dashboard", ticker)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="trading-main panel">
        <div className="trading-title blue">Portfolio</div>
        <hr />
        <table>
          <tbody>
            <tr>
              <th>Stock:</th>
              <th>Shares:</th>
              <th>Bought($):</th>
              <th>Actual($):</th>
              <th>Return:</th>
            </tr>
            {account.holdings.map((holding, index) => {
              const { bought, actual, back } = valueOf(holding);

              return (
                <tr key={index}>
                  <td>
                    <button
                      type="button"
                      className="blue hover:underline"
                      onClick={() => open("dashboard", holding.ticker)}
                    >
                      {holding.ticker}
                    </button>
                  </td>
                  <td>{holding.count}</td>
                  <td>{bought}</td>
                  <td>{actual}</td>
                  <td>{back}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        className="trading-go panel"
        onClick={() => open("dashboard")}
      >
        TRADE
      </button>
      <button
        type="button"
        className="trading-go trading-reset panel"
        onClick={() => change({ dialog: "reset" })}
      >
        RESET
      </button>
      <Glance account={account} />
    </div>
  );
};

export default Portfolio;
