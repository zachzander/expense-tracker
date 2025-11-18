'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Expense } from '@/types';

interface ExpenseListProps {
  view: 'daily' | 'weekly' | 'monthly';
  selectedDate?: string;
  startDate?: string;
  endDate?: string;
  selectedCategory?: string;
  onEdit: (expense: Expense) => void;
  onDelete: (expenseId: number) => void;
  refreshTrigger?: number;
}

export default function ExpenseList({
  view,
  selectedDate,
  startDate,
  endDate,
  selectedCategory,
  onEdit,
  onDelete,
  refreshTrigger
}: ExpenseListProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchExpenses = async () => {
      setLoading(true);
      setError('');
      try {
        let url = '/api/expenses';

        if (startDate && endDate) {
          // Date range filter
          url += `?startDate=${startDate}&endDate=${endDate}`;
        } else if (view === 'daily') {
          const date = selectedDate || new Date().toISOString().split('T')[0];
          url += `?date=${date}`;
        } else if (view === 'weekly') {
          url += '?period=week';
        } else if (view === 'monthly') {
          url += '?period=month';
        }

        if (selectedCategory && selectedCategory !== 'All Categories') {
          url += `${url.includes('?') ? '&' : '?'}category=${encodeURIComponent(selectedCategory)}`;
        }

        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          const filteredExpenses = data.expenses;

          // Sort by date desc, then time desc
          filteredExpenses.sort((a: Expense, b: Expense) => {
            if (a.date !== b.date) {
              return b.date.localeCompare(a.date);
            }
            return b.time.localeCompare(a.time);
          });

          setExpenses(filteredExpenses);
        } else {
          setError('Failed to load expenses');
        }
      } catch {
        setError('Failed to load expenses');
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [view, selectedDate, startDate, endDate, selectedCategory, refreshTrigger]);

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const groupExpensesByDate = (expenses: Expense[]) => {
    const grouped: { [date: string]: Expense[] } = {};
    expenses.forEach(expense => {
      if (!grouped[expense.date]) {
        grouped[expense.date] = [];
      }
      grouped[expense.date].push(expense);
    });
    return grouped;
  };

  const getTitle = () => {
    switch (view) {
      case 'daily':
        return selectedDate ? `Expenses for ${formatDate(selectedDate)}` : 'Today\'s Expenses';
      case 'weekly':
        return 'Last 7 Days Expenses';
      case 'monthly':
        return 'This Month\'s Expenses';
      default:
        return 'Expenses';
    }
  };

  const getEmptyMessage = () => {
    switch (view) {
      case 'daily':
        return selectedDate ? `No expenses for ${formatDate(selectedDate)}` : 'No expenses today';
      case 'weekly':
        return 'No expenses in the last 7 days';
      case 'monthly':
        return 'No expenses this month';
      default:
        return 'No expenses found';
    }
  };

  const renderExpenseItem = (expense: Expense) => (
    <div
      key={expense.id}
      className="flex items-center justify-between p-4 border rounded-lg group hover:shadow-md transition-shadow"
    >
      <div className="flex items-center space-x-3">
        <div className="text-2xl">
          {expense.category === 'Food' ? '🍽️' :
           expense.category === 'Transport' ? '🚗' :
           expense.category === 'Entertainment' ? '🎬' :
           expense.category === 'Shopping' ? '🛍️' :
           expense.category === 'Bills' ? '💡' :
           expense.category === 'Healthcare' ? '🏥' :
           expense.category === 'Education' ? '📚' : '🌶️'}
        </div>
        <div>
          <p className="font-medium">₹{expense.amount.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">{expense.category}</p>
          {expense.description && (
            <p className="text-sm text-muted-foreground">{expense.description}</p>
          )}
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <div className="text-right">
          {view !== 'daily' && (
            <p className="text-xs text-muted-foreground">{formatDate(expense.date)}</p>
          )}
          <p className="text-sm font-medium">{formatTime(expense.time)}</p>
        </div>
        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(expense)}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(expense.id)}
            className="text-red-600 hover:text-red-700"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">Loading expenses...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-red-500">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{getTitle()}</CardTitle>
      </CardHeader>
      <CardContent>
        {expenses.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">{getEmptyMessage()}</p>
        ) : view === 'daily' ? (
          <div className="space-y-4">
            {expenses.map(renderExpenseItem)}
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupExpensesByDate(expenses))
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([date, dateExpenses]) => (
                <div key={date}>
                  <h3 className="text-lg font-semibold mb-3 text-muted-foreground">
                    {formatDate(date)}
                  </h3>
                  <div className="space-y-3">
                    {dateExpenses.map(renderExpenseItem)}
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
