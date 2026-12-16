import { wholePriceOf } from "./shares";

// What everyone starts with, in virtual dollars.
const START = 10000;

// Shares bought at one price.
export interface Holding {
  ticker: string;
  price: number;
  count: number;
}

export interface Account {
  balance: number;
  // Made or lost so far, by selling.
  gain: number;
  holdings: Holding[];
}

export const NEW_ACCOUNT: Account = { balance: START, gain: 0, holdings: [] };

// Why a trade cannot go through.
export type Problem = "invalid" | "fund" | "share";

const toCount = (typed: string) => parseInt(typed, 10);

export const buy = (
  account: Account,
  ticker: string,
  typed: string
): Account | Problem => {
  const count = toCount(typed);
  const price = wholePriceOf(ticker);
  if (!(count > 0)) return "invalid";
  if (count * price > account.balance) return "fund";

  const same = (holding: Holding) =>
    holding.ticker === ticker && holding.price === price;
  const { holdings } = account;

  return {
    ...account,
    balance: account.balance - count * price,
    holdings: holdings.some(same)
      ? holdings.map((holding) =>
          same(holding) ? { ...holding, count: holding.count + count } : holding
        )
      : [...holdings, { ticker, price, count }],
  };
};

export const sell = (
  account: Account,
  holding: Holding,
  typed: string
): Account | Problem => {
  const count = toCount(typed);
  if (!(count > 0)) return "invalid";
  if (count > holding.count) return "share";
  const price = wholePriceOf(holding.ticker);

  return {
    balance: account.balance + count * price,
    gain: account.gain + count * (price - holding.price),
    holdings: account.holdings
      .map((one) =>
        one === holding ? { ...one, count: one.count - count } : one
      )
      .filter((one) => one.count > 0),
  };
};

export const totals = ({ balance, gain }: Account) => ({
  total: START + gain,
  gain,
  balance,
  invested: START - balance + gain,
});

// What a holding was bought for, what it is worth now and the difference.
export const valueOf = ({ ticker, price, count }: Holding) => {
  const bought = price * count;
  const actual = wholePriceOf(ticker) * count;
  return { bought, actual, back: actual - bought };
};
