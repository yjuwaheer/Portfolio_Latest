// Context
import { useRecord } from "../../../contexts/MemoryContext";
// Data
import { Account, NEW_ACCOUNT, Problem } from "./account";

export type TradingPage = "dashboard" | "info" | "portfolio";

const START = {
  page: "dashboard" as TradingPage,
  ticker: "TSLA",
  search: "",
  // Whether the results of the search are open.
  searching: false,
  // How many days the chart on the info page goes back.
  days: 5,
  // What is typed beside Buy, and beside Sell for each of the holdings.
  buying: "",
  selling: {} as Record<number, string>,
  dialog: "" as "" | "reset" | Problem,
  account: NEW_ACCOUNT as Account,
};

export const useTrading = () => {
  const [state, change] = useRecord("trading", START);

  const open = (page: TradingPage, ticker = state.ticker) =>
    change({
      page,
      ticker,
      search: "",
      searching: false,
      days: 5,
      buying: "",
      selling: {},
    });

  // Goes through with a trade, or says why it cannot.
  const trade = (result: Account | Problem) =>
    change({
      buying: "",
      selling: {},
      ...(typeof result === "string"
        ? { dialog: result }
        : { account: result }),
    });

  return { state, change, open, trade };
};
