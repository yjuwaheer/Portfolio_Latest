import { Account, buy, NEW_ACCOUNT, sell, totals } from "./account";
import { priceOf, pricesOf, wholePriceOf } from "./shares";

const price = wholePriceOf("TSLA");
const bought = (count: string) => buy(NEW_ACCOUNT, "TSLA", count) as Account;

test("the sample prices are the same every time, and end near the price of the share", () => {
  expect(pricesOf("TSLA")).toHaveLength(252);
  expect(priceOf("TSLA")).toBe(priceOf("TSLA"));
  expect(Math.abs(priceOf("TSLA") / 700 - 1)).toBeLessThan(0.25);
  pricesOf("T").forEach(({ open, high, low, close }) => {
    expect(high).toBeGreaterThanOrEqual(Math.max(open, close));
    expect(low).toBeLessThanOrEqual(Math.min(open, close));
  });
});

test("buying takes money off the balance, and adds up at the same price", () => {
  const account = buy(bought("2"), "TSLA", "3") as Account;
  expect(account.balance).toBe(10000 - 5 * price);
  expect(account.holdings).toEqual([{ ticker: "TSLA", price, count: 5 }]);
  expect(totals(account).invested).toBe(5 * price);
  expect(totals(account).total).toBe(10000);
});

test("selling gives the money back, with what the share gained", () => {
  const account: Account = {
    balance: 9000,
    gain: 0,
    holdings: [{ ticker: "TSLA", price: 100, count: 10 }],
  };
  const after = sell(account, account.holdings[0], "4") as Account;
  expect(after.gain).toBe(4 * (price - 100));
  expect(after.balance).toBe(9000 + 4 * price);
  expect(after.holdings[0].count).toBe(6);
  expect(totals(after).invested).toBe(600);
  expect((sell(after, after.holdings[0], "6") as Account).holdings).toEqual([]);
});

test("a trade that cannot go through says why", () => {
  expect(buy(NEW_ACCOUNT, "TSLA", "")).toBe("invalid");
  expect(buy(NEW_ACCOUNT, "TSLA", "-1")).toBe("invalid");
  expect(buy(NEW_ACCOUNT, "TSLA", "1000")).toBe("fund");
  const account = bought("1");
  expect(sell(account, account.holdings[0], "2")).toBe("share");
});
