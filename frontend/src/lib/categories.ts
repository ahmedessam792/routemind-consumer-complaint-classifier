import type { CategoryKey } from "./types";

export interface CategoryMeta {
  key: CategoryKey;
  /** CSS variable name holding the theme-aware accent (jewel destination color). */
  accentVar: string;
  /** Suggested routing destination (product copy, not a model claim). */
  department: string;
  /** Compact station name for tight rail contexts. */
  station: string;
  /** Short plain-language description of what this category covers. */
  blurb: string;
}

/**
 * Fixed id order (0..4) — matches the saved model's config.id2label. The routing
 * rail renders destinations in exactly this order so hue adjacency stays stable and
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
    department: "Card Operations",
    station: "Cards",
    blurb: "Card fees, billing disputes, rewards, interest, and fraudulent charges.",
  },
  credit_reporting: {
    key: "credit_reporting",
    accentVar: "--cat-credit_reporting",
    department: "Credit Bureau",
    station: "Reporting",
    blurb: "Credit report accuracy, disputes, unrecognized accounts, and bureau responses.",
  },
  debt_collection: {
    key: "debt_collection",
    accentVar: "--cat-debt_collection",
    department: "Collections",
    station: "Collections",
    blurb: "Collector contact, disputed or paid debts, validation, and pressure tactics.",
  },
  mortgages_and_loans: {
    key: "mortgages_and_loans",
    accentVar: "--cat-mortgages_and_loans",
    department: "Lending & Servicing",
    station: "Lending",
    blurb: "Mortgage, student, auto, and personal loans, servicing, payments, and escrow.",
  },
  retail_banking: {
    key: "retail_banking",
    accentVar: "--cat-retail_banking",
    department: "Deposit Services",
    station: "Banking",
    blurb: "Checking and savings, deposits, holds, overdraft fees, transfers, and access.",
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
