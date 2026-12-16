import React, { FormEvent } from "react";
// Components
import Glyph from "../Glyph";
// Data
import { SHARES } from "./shares";
import { useTrading } from "./state";

const Search = () => {
  const { state, change, open } = useTrading();
  const { page, search, searching } = state;
  const asked = search.trim();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (SHARES[asked]) open(page, asked);
  };

  return (
    <form className="trading-search panel" onSubmit={submit}>
      <input
        type="text"
        placeholder="TSLA"
        aria-label="Search for a share"
        value={search}
        onChange={({ target }) =>
          change({
            search: target.value.toUpperCase(),
            searching: !!target.value.trim(),
          })
        }
      />
      <button type="submit" aria-label="Search">
        <Glyph name="searchBold" />
      </button>
      {searching && asked && (
        <div className="trading-results">
          {Object.entries(SHARES)
            .filter(
              ([ticker, { name }]) =>
                ticker.includes(asked) || name.toUpperCase().includes(asked)
            )
            .map(([ticker, { name }]) => (
              <div key={ticker}>
                <span>{name}</span>{" "}
                <button type="button" onClick={() => open(page, ticker)}>
                  {ticker}
                </button>
              </div>
            ))}
        </div>
      )}
    </form>
  );
};

export default Search;
