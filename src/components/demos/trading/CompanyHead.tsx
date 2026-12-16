import React from "react";
// Data
import { SHARES } from "./shares";

interface Props {
  ticker: string;
  price: number;
  // The button on the right.
  children: React.ReactNode;
}

const CompanyHead = ({ ticker, price, children }: Props) => {
  const { name } = SHARES[ticker];

  return (
    <div className="company-head">
      <span className="company-mark" aria-hidden="true">
        {name[0]}
      </span>
      <div>
        <div>
          {name} ({ticker})
        </div>
        <div className="company-price blue">
          {price} <span>USD</span>
        </div>
      </div>
      {children}
    </div>
  );
};

export default CompanyHead;
