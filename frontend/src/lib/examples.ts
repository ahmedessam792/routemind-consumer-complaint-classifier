import type { CategoryKey } from "./types";

/**
 * One example complaint per category — used for the "Try an example" chips and for
 * demonstrating each of the five routes. These are illustrative narratives only.
 */
export interface Example {
  key: CategoryKey;
  short: string;
  text: string;
}

export const EXAMPLES: Example[] = [
  {
    key: "credit_card",
    short: "Card",
    text: "I was charged an annual fee on my credit card that the representative promised would be waived when I signed up. I have called three times and nobody will reverse the charge or explain why it was applied to my account.",
  },
  {
    key: "credit_reporting",
    short: "Report",
    text: "There is an account listed on my credit report that does not belong to me. I filed a dispute with the credit bureau over a month ago, but the inaccurate account is still showing and it is lowering my score.",
  },
  {
    key: "debt_collection",
    short: "Collection",
    text: "A collection agency keeps calling me several times a day about a debt that I already paid off last year. They are now threatening to take me to court even though I have sent them proof of payment.",
  },
  {
    key: "mortgages_and_loans",
    short: "Loan",
    text: "My mortgage servicer misapplied my monthly payment and is now reporting my loan as past due. They have started adding late fees and charging my escrow account, and no one can tell me where my payment went.",
  },
  {
    key: "retail_banking",
    short: "Banking",
    text: "My bank placed a two-week hold on a check I deposited into my checking account, and while I could not access my own money they charged me several overdraft fees on payments that would have cleared otherwise.",
  },
];
