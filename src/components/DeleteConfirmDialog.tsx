'use client';

import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Expense } from '@/types';

interface DeleteConfirmDialogProps {
  expense: Expense | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExpenseDeleted: () => void;
}

export default function DeleteConfirmDialog({
  expense,
  open,
  onOpenChange,
  onExpenseDeleted
}: DeleteConfirmDialogProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleDelete = async () => {
    if (!expense) return;

    console.log('DeleteConfirmDialog: About to fetch expense.id:', expense.id, 'Type:', typeof expense.id);
    console.log('DeleteConfirmDialog: Fetch URL:', `/api/expenses/${expense.id}`);

    setLoading(true);

    try {
      const response = await fetch(`/api/expenses/${expense.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSuccess('Expense deleted successfully!');
        onExpenseDeleted();
        setTimeout(() => {
          onOpenChange(false);
          setSuccess('');
        }, 1000);
      } else {
        console.error('Failed to delete expense');
      }
    } catch {
      console.error('Failed to delete expense');
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Expense</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this expense? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {expense && (
          <div className="py-4">
            <div className="flex items-center space-x-3 p-4 border rounded-lg bg-muted/50">
              <div className="text-2xl">
                {expense.category === 'Food' ? '🍽️' :
                 expense.category === 'Transport' ? '🚗' :
                 expense.category === 'Entertainment' ? '🎬' :
                 expense.category === 'Shopping' ? '🛍️' :
                 expense.category === 'Bills' ? '💡' :
                 expense.category === 'Healthcare' ? '🏥' :
                 expense.category === 'Education' ? '📚' : '📦'}
              </div>
              <div className="flex-1">
                <p className="font-medium">₹{expense.amount.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">{expense.category}</p>
                {expense.description && (
                  <p className="text-sm text-muted-foreground">{expense.description}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDate(expense.date)} at {formatTime(expense.time)}
                </p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <Alert>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
