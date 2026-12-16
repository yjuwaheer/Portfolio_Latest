import React from "react";
// Data
import { SHARES } from "./shares";

// The lines about a company. The phone number is made up.
const CompanyFacts = ({ ticker }: { ticker: string }) => {
  const { industry, worth } = SHARES[ticker];

  return (
    <>
      <div>
        Mkt Cap: <b>{worth.toFixed(2)} B</b>
      </div>
      <div>
        Industry: <b>{industry}</b>
      </div>
      <div>
        Country: <b>US</b>
      </div>
      <div>
        Phone: <b>+15550100100</b>
      </div>
      <div>
        Website: <b className="blue">{ticker}</b>
      </div>
    </>
  );
};

export default CompanyFacts;
