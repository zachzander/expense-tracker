'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DailySummary as DailySummaryType } from '@/types';

interface DailySummaryProps {
  refreshTrigger: number;
}

export default function DailySummary({ refreshTrigger }: DailySummaryProps) {
  const [summary, setSummary] = useState<DailySummaryType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError('');
      try {
        const today = new Date().toISOString().split('T')[0];
        const response = await fetch(`/api/daily-summary?date=${today}`);
        if (response.ok) {
          const data = await response.json();
          setSummary(data);
        } else {
          setError('Failed to load summary');
        }
      } catch (err) {
        setError('Failed to load summary');
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [refreshTrigger]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'blocked':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getProgressColor = (status: string) => {
    switch (status) {
      case 'ok':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'blocked':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">Loading summary...</p>
        </CardContent>
      </Card>
    );
  }

  if (error || !summary) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-red-500">{error || 'No data available'}</p>
        </CardContent>
      </Card>
    );
  }

  const amountProgress = Math.min((summary.totalAmount / 350) * 100, 100);
  const countProgress = Math.min((summary.expenseCount / 15) * 100, 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Total Spent</span>
            <span className={`text-sm font-medium ${getStatusColor(summary.limitStatus)}`}>
              ₹{summary.totalAmount.toFixed(2)} / ₹350
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${getProgressColor(summary.limitStatus)}`}
              style={{ width: `${amountProgress}%` }}
            ></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Expense Count</span>
            <span className={`text-sm font-medium ${getStatusColor(summary.limitStatus)}`}>
              {summary.expenseCount} / 15
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${getProgressColor(summary.limitStatus)}`}
              style={{ width: `${countProgress}%` }}
            ></div>
          </div>
        </div>

        {summary.message && (
          <p className={`text-sm text-center ${getStatusColor(summary.limitStatus)}`}>
            {summary.message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
