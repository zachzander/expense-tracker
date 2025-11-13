export const LIMITS = {
  DAILY_AMOUNT: 350,
  DAILY_COUNT: 15,
  WARNING_AMOUNT: 280, // 80% of daily amount
  WARNING_COUNT: 12,   // 80% of daily count
};

export const CATEGORIES = [
  'Food',
  'Transport',
  'Utilities',
  'Groceries',
  'Health',
  'Entertainment',
  'Others'
] as const;
