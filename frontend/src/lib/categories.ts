import type { CategoryKey } from "./types";

export interface CategoryMeta {
  key: CategoryKey;
  /** CSS variable name holding the theme-aware accent. */
  accentVar: string;
  /** Suggested routing destination (product copy, not a model claim). */
  department: string;
  /** Short plain-language description of what this category covers. */
  blurb: string;
}

/**
 * Fixed id order (0..4) — matches the saved model's config.id2label. The routing
 * ladder renders in exactly this order so category→color adjacency is stable and
 * color-vision-safe. Display labels come from the backend /api/model response.
 */
export const CATEGORY_ORDER: CategoryKey[] = [
  "credit_card",
  "credit_reporting",
  "debt_collection",
  "mortgages_and_loans",
  "retail_banking",
];

export const CATEGORIES: Record<CategoryKey, CategoryMeta> = {
  credit_card: {
    key: "credit_card",
    accentVar: "--cat-credit_card",
    department: "Card Operations & Disputes",
    blurb:
      "Issues with credit card accounts — fees, billing disputes, rewards, interest, closures, or fraudulent charges.",
  },
  credit_reporting: {
    key: "credit_reporting",
    accentVar: "--cat-credit_reporting",
    department: "Credit Bureau Relations",
    blurb:
      "Problems with credit reports and scores — inaccurate information, disputes, unrecognized accounts, or bureau responses.",
  },
  debt_collection: {
    key: "debt_collection",
    accentVar: "--cat-debt_collection",
    department: "Collections Compliance",
    blurb:
      "Debt collection conduct — repeated contact, disputed or already-paid debts, validation, and threatening practices.",
  },
  mortgages_and_loans: {
    key: "mortgages_and_loans",
    accentVar: "--cat-mortgages_and_loans",
    department: "Lending & Loan Servicing",
    blurb:
      "Mortgages, student, auto, and personal loans — servicing, payments, escrow, modifications, and origination.",
  },
  retail_banking: {
    key: "retail_banking",
    accentVar: "--cat-retail_banking",
    department: "Branch & Deposit Services",
    blurb:
      "Everyday banking — checking and savings accounts, deposits, holds, overdraft fees, transfers, and account access.",
  },
};

export function accent(key: CategoryKey): string {
  return `var(${CATEGORIES[key].accentVar})`;
}

/** Fallback display labels (backend /api/model is the source of truth when available). */
export const DISPLAY_LABELS: Record<CategoryKey, string> = {
  credit_card: "Credit Card",
  credit_reporting: "Credit Reporting",
  debt_collection: "Debt Collection",
  mortgages_and_loans: "Mortgages and Loans",
  retail_banking: "Retail Banking",
};
