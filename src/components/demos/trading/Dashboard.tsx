import React, { FormEvent } from "react";
// Components
import CompanyFacts from "./CompanyFacts";
import CompanyHead from "./CompanyHead";
import Glance from "./Glance";
import PriceChart from "./PriceChart";
import Search from "./Search";
// Data
import { buy, sell, valueOf } from "./account";
import { wholePriceOf } from "./shares";
import { useTrading } from "./state";

const Dashboard = () => {
  const { state, change, open, trade } = useTrading();
  const { ticker, buying, selling, account } = state;

  const submitBuy = (event: FormEvent) => {
    event.preventDefault();
    trade(buy(account, ticker, buying));
  };

  return (
    <div className="trading-page trading-dashboard">
      <Search />

      <div className="trading-main panel">
        <CompanyHead ticker={ticker} price={wholePriceOf(ticker)}>
          <button
            type="button"
            className="company-more"
            onClick={() => open("info")}
          >
            More Info
          </button>
        </CompanyHead>
        <div className="trading-chart">
          <div>
            <PriceChart ticker={ticker} days={5} width={460} />
          </div>
          <div className="trading-beside">
            <div className="trading-facts">
              <CompanyFacts ticker={ticker} />
            </div>
            <form className="trading-buy" onSubmit={submitBuy}>
              <input
                type="number"
                min="1"
                placeholder="Shares"
                aria-label="Shares to buy"
                value={buying}
                onChange={(event) => change({ buying: event.target.value })}
              />
              <button type="submit">Buy</button>
            </form>
          </div>
        </div>
      </div>

      <div className="trading-holdings panel">
        <div className="trading-title blue">Holdings</div>
        <hr />
        <table>
          <tbody>
            <tr>
              <th>Stock:</th>
              <th>Shares:</th>
              <th>Bought($):</th>
              <th>Actual($):</th>
              <th>Return:</th>
              <th className="trading-sell-column" />
            </tr>
            {account.holdings.map((holding, index) => {
              if (holding.ticker !== ticker) return null;
              const { bought, actual, back } = valueOf(holding);
              const typed = selling[index] || "";

              return (
                <tr key={index}>
                  <td className="font-black">{holding.ticker}</td>
                  <td>{holding.count}</td>
                  <td>{bought}</td>
                  <td>{actual}</td>
                  <td>{back}</td>
                  <td>
                    <form
                      className="trading-sell"
                      onSubmit={(event) => {
                        event.preventDefault();
                        trade(sell(account, holding, typed));
                      }}
                    >
                      <input
                        type="number"
                        min="1"
                        placeholder="Shares"
                        aria-label="Shares to sell"
                        value={typed}
                        onChange={({ target }) =>
                          change({
                            selling: { ...selling, [index]: target.value },
                          })
                        }
                      />
                      <button type="submit">Sell</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        className="trading-go panel"
        onClick={() => open("portfolio")}
      >
        PORTFOLIO
      </button>
      <Glance account={account} />
    </div>
  );
};

export default Dashboard;
