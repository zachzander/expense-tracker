import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { LIMITS } from '@/lib/constants';
import type { Expense } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get('date');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const category = searchParams.get('category');
    const period = searchParams.get('period'); // 'day' | 'week' | 'month'

    let query = 'SELECT * FROM expenses';
    const params: (string | number)[] = [];

    // Build WHERE clause based on filters
    const conditions: string[] = [];

    if (date) {
      conditions.push('date = ?');
      params.push(date);
    }

    if (startDate && endDate) {
      conditions.push('date >= ? AND date <= ?');
      params.push(startDate, endDate);
    }

    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }

    if (period) {
      const today = new Date().toISOString().split('T')[0];
      if (period === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        conditions.push('date >= ? AND date <= ?');
        params.push(weekAgo.toISOString().split('T')[0], today);
      } else if (period === 'month') {
        const monthStart = new Date();
        monthStart.setDate(1);
        conditions.push('date >= ? AND date <= ?');
        params.push(monthStart.toISOString().split('T')[0], today);
      }
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY date DESC, time DESC';

    const expenses = db.prepare(query).all(...params) as Expense[];

    return NextResponse.json({ expenses, count: expenses.length });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, category, description, date, time } = body;

    // Validation
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be greater than 0' }, { status: 400 });
    }

    if (!category) {
      return NextResponse.json({ error: 'Category is required' }, { status: 400 });
    }

    if (!date || !time) {
      return NextResponse.json({ error: 'Date and time are required' }, { status: 400 });
    }

    // Check daily limits for the given date
    const todayExpenses = db.prepare('SELECT * FROM expenses WHERE date = ?').all(date) as Expense[];
    const todayCount = todayExpenses.length;
    const todayTotal = todayExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Hard limits - block if exceeded
    if (todayCount >= LIMITS.DAILY_COUNT) {
      return NextResponse.json(
        { error: `Daily limit reached (${LIMITS.DAILY_COUNT} expenses)`, limitStatus: 'blocked' },
        { status: 400 }
      );
    }

    if (todayTotal + amount > LIMITS.DAILY_AMOUNT) {
      return NextResponse.json(
        { error: `Daily amount limit would be exceeded (₹${LIMITS.DAILY_AMOUNT})`, limitStatus: 'blocked' },
        { status: 400 }
      );
    }

    // Insert expense
    const result = db.prepare(
      'INSERT INTO expenses (amount, category, description, date, time) VALUES (?, ?, ?, ?, ?)'
    ).run(amount, category, description || null, date, time);

    const newExpense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid) as Expense;

    // Calculate new totals for limit status
    const newCount = todayCount + 1;
    const newTotal = todayTotal + amount;

    let limitStatus: 'ok' | 'warning' | 'blocked' = 'ok';
    let message = '';

    if (newCount >= LIMITS.WARNING_COUNT) {
      limitStatus = 'warning';
      message = `Warning: ${newCount}/${LIMITS.DAILY_COUNT} expenses used today`;
    }

    if (newTotal >= LIMITS.WARNING_AMOUNT) {
      limitStatus = 'warning';
      message = `Warning: ₹${newTotal.toFixed(0)}/₹${LIMITS.DAILY_AMOUNT} spent today`;
    }

    return NextResponse.json({ expense: newExpense, limitStatus, message }, { status: 201 });
  } catch (error) {
    console.error('Error creating expense:', error);
    return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
  }
}
