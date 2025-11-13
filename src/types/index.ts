export interface Expense {
  id: number;
  amount: number;
  category: string;
  description?: string;
  date: string; // YYYY-MM-DD format
  time: string; // HH:MM format
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
}

export interface DailySummary {
  date: string;
  totalAmount: number;
  expenseCount: number;
  limitStatus: 'ok' | 'warning' | 'blocked';
  message?: string;
}
