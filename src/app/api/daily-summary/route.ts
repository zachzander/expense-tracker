import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { LIMITS } from '@/lib/constants';
import type { Expense } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

    const expenses = db.prepare('SELECT * FROM expenses WHERE date = ?').all(date) as Expense[];

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const expenseCount = expenses.length;

    // Calculate limit status
    let limitStatus: 'ok' | 'warning' | 'blocked' = 'ok';
    let message = '';

    if (expenseCount >= LIMITS.DAILY_COUNT) {
      limitStatus = 'blocked';
      message = `Daily limit reached: ${expenseCount}/${LIMITS.DAILY_COUNT} expenses`;
    } else if (totalAmount >= LIMITS.DAILY_AMOUNT) {
      limitStatus = 'blocked';
      message = `Daily amount limit reached: ₹${totalAmount.toFixed(0)}/₹${LIMITS.DAILY_AMOUNT}`;
    } else if (expenseCount >= LIMITS.WARNING_COUNT) {
      limitStatus = 'warning';
      message = `Approaching limit: ${expenseCount}/${LIMITS.DAILY_COUNT} expenses used`;
    } else if (totalAmount >= LIMITS.WARNING_AMOUNT) {
      limitStatus = 'warning';
      message = `Approaching limit: ₹${totalAmount.toFixed(0)}/₹${LIMITS.DAILY_AMOUNT} spent`;
    }

    // Group by category
    const byCategory: Record<string, number> = {};
    expenses.forEach(exp => {
      byCategory[exp.category] = (byCategory[exp.category] || 0) + exp.amount;
    });

    return NextResponse.json({
      date,
      totalAmount,
      expenseCount,
      limitStatus,
      message,
      byCategory,
    });
  } catch (error) {
    console.error('Error fetching daily summary:', error);
    return NextResponse.json({ error: 'Failed to fetch daily summary' }, { status: 500 });
  }
}
