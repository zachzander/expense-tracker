import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import type { Expense } from '@/types';

// Force rebuild

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    console.log('API GET /expenses/[id]: Raw params object:', params);
    const { id } = await params;
    console.log('API GET /expenses/[id]: Extracted id value:', id, 'Type:', typeof id);
    const expenseId = parseInt(id, 10);
    console.log('API GET /expenses/[id]: expenseId after parseInt:', expenseId, 'Type:', typeof expenseId);
    const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(expenseId) as Expense;
    console.log('API GET /expenses/[id]: Database query result:', expense);

    if (!expense) {
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    return NextResponse.json({ expense });
  } catch (error) {
    console.error('Error fetching expense:', error);
    return NextResponse.json({ error: 'Failed to fetch expense' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    console.log('API PUT /expenses/[id]: Raw params object:', params);
    const { id } = await params;
    console.log('API PUT /expenses/[id]: Extracted id value:', id, 'Type:', typeof id);
    const expenseId = parseInt(id, 10);
    console.log('API PUT /expenses/[id]: expenseId after parseInt:', expenseId, 'Type:', typeof expenseId);
    const body = await request.json();
    console.log('API PUT /expenses/[id]: Request body:', body);
    const { amount, category, description, date, time } = body;

    // Validation
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be greater than 0' }, { status: 400 });
    }

    // Update expense
    const result = db.prepare(
      'UPDATE expenses SET amount = ?, category = ?, description = ?, date = ?, time = ? WHERE id = ?'
    ).run(body.amount, body.category, body.description || null, body.date, body.time, expenseId);
    console.log('API PUT /expenses/[id]: Database update result:', result);

    if (result.changes === 0) {
      console.log('API PUT /expenses/[id]: No rows affected - expense not found');
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    const updatedExpense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(expenseId) as Expense;
    console.log('API PUT /expenses/[id]: Updated expense from DB:', updatedExpense);

    return NextResponse.json({ expense: updatedExpense });
  } catch (error) {
    console.error('Error updating expense:', error);
    return NextResponse.json({ error: 'Failed to update expense' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    console.log('API DELETE /expenses/[id]: Raw params object:', params);
    const { id } = await params;
    console.log('API DELETE /expenses/[id]: Extracted id value:', id, 'Type:', typeof id);
    const expenseId = parseInt(id, 10);
    console.log('API DELETE /expenses/[id]: expenseId after parseInt:', expenseId, 'Type:', typeof expenseId);
    const result = db.prepare('DELETE FROM expenses WHERE id = ?').run(expenseId);
    console.log('API DELETE /expenses/[id]: Database delete result:', result);

    if (result.changes === 0) {
      console.log('API DELETE /expenses/[id]: No rows affected - expense not found');
      return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    return NextResponse.json({ error: 'Failed to delete expense' }, { status: 500 });
  }
}
