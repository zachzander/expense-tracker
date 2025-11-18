'use client';

import React, { useState, useEffect } from 'react';
import ExpenseForm from '../src/components/ExpenseForm';
import ExpenseList from '../src/components/ExpenseList';
import DailySummary from '../src/components/DailySummary';
import AlertBanner from '../src/components/AlertBanner';
import CategoryFilter from '../src/components/CategoryFilter';
import ViewSelector from '../src/components/ViewSelector';
import DateFilter from '../src/components/DateFilter';
import EditExpenseDialog from '../src/components/EditExpenseDialog';
import DeleteConfirmDialog from '../src/components/DeleteConfirmDialog';
import { DailySummary as DailySummaryType, Expense } from '../src/types';

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedView, setSelectedView] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string | null>(null); // ✅ ADD THIS
  const [endDate, setEndDate] = useState<string | null>(null);     // ✅ ADD THIS
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [dailySummary, setDailySummary] = useState<DailySummaryType | null>(null);

  // Dialog states
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteExpense, setDeleteExpense] = useState<Expense | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const response = await fetch(`/api/daily-summary?date=${today}`);
        if (response.ok) {
          const data = await response.json();
          setDailySummary(data);
        }
      } catch {
        console.error('Failed to load summary');
      }
    };

    fetchSummary();
  }, [refreshTrigger]);

  const handleExpenseAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  const handleViewChange = (view: 'daily' | 'weekly' | 'monthly') => {
    setSelectedView(view);
    // Reset filters when changing views
    setSelectedDate(null);
    setStartDate(null);
    setEndDate(null);
  };

  const handleDateChange = (date: string | null) => {
    setSelectedDate(date);
    // Clear date range when single date is selected
    setStartDate(null);
    setEndDate(null);
    // When a specific date is selected, switch to daily view
    if (date) {
      setSelectedView('daily');
    }
  };

  const handleDateRangeChange = (start: string | null, end: string | null) => { // ✅ FIX THIS
    setStartDate(start);
    setEndDate(end);
    // Clear single date when date range is selected
    setSelectedDate(null);
  };

  const handleEditExpense = (expense: Expense) => {
    setEditExpense(expense);
    setEditDialogOpen(true);
  };

  const handleDeleteExpense = async (expenseId: number) => {
    try {
      // Fetch the expense details for the delete dialog
      const response = await fetch(`/api/expenses/${expenseId}`);
      if (response.ok) {
        const data = await response.json();
        setDeleteExpense(data.expense);
        setDeleteDialogOpen(true);
      }
    } catch {
      console.error('Failed to fetch expense for deletion');
    }
  };

  const handleExpenseUpdated = () => {
    setRefreshTrigger(prev => prev + 1);
    setEditDialogOpen(false);
    setEditExpense(null);
  };

  const handleExpenseDeleted = () => {
    setRefreshTrigger(prev => prev + 1);
    setDeleteDialogOpen(false);
    setDeleteExpense(null);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <h1 className="text-3xl font-bold text-center mb-8">Expense Tracker</h1>

        {dailySummary && (
          <AlertBanner
            limitStatus={dailySummary.limitStatus}
            message={dailySummary.message}
          />
        )}

        <DailySummary refreshTrigger={refreshTrigger} />

        <ExpenseForm onExpenseAdded={handleExpenseAdded} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ViewSelector
            selectedView={selectedView}
            onViewChange={handleViewChange}
          />
          <DateFilter
            onDateChange={handleDateChange}
            onDateRangeChange={handleDateRangeChange}
          />
        </div>

        <CategoryFilter onCategoryChange={handleCategoryChange} />

        <ExpenseList
          view={selectedView}
          selectedDate={selectedDate || undefined}
          startDate={startDate || undefined}  
          endDate={endDate || undefined}      
          selectedCategory={selectedCategory}
          onEdit={handleEditExpense}
          onDelete={handleDeleteExpense}
          refreshTrigger={refreshTrigger}
        />

        <EditExpenseDialog
          expense={editExpense}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onExpenseUpdated={handleExpenseUpdated}
        />

        <DeleteConfirmDialog
          expense={deleteExpense}
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onExpenseDeleted={handleExpenseDeleted}
        />
      </div>
    </main>
  );
}