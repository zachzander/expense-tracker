'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface DateFilterProps {
  onDateChange: (date: string | null) => void;
  onDateRangeChange: (startDate: string | null, endDate: string | null) => void;
}

export default function DateFilter({ onDateChange, onDateRangeChange }: DateFilterProps) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const handleSingleDateChange = (date: string) => {
    setSelectedDate(date);
    onDateChange(date || null);
    // Clear date range when single date is selected
    setStartDate('');
    setEndDate('');
    onDateRangeChange(null, null);
  };

  const handleDateRangeChange = () => {
    onDateRangeChange(startDate || null, endDate || null);
    // Clear single date when date range is selected
    setSelectedDate('');
    onDateChange(null);
  };

  const handleQuickFilter = (type: 'today' | 'last7' | 'thisMonth') => {
    const today = new Date();
    let start: string | null = null;
    let end: string | null = null;
    let single: string | null = null;

    switch (type) {
      case 'today':
        single = today.toISOString().split('T')[0];
        break;
      case 'last7':
        const weekAgo = new Date();
        weekAgo.setDate(today.getDate() - 7);
        start = weekAgo.toISOString().split('T')[0];
        end = today.toISOString().split('T')[0];
        break;
      case 'thisMonth':
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        start = monthStart.toISOString().split('T')[0];
        end = today.toISOString().split('T')[0];
        break;
    }

    if (single) {
      setSelectedDate(single);
      onDateChange(single);
      setStartDate('');
      setEndDate('');
      onDateRangeChange(null, null);
    } else {
      setStartDate(start || '');
      setEndDate(end || '');
      onDateRangeChange(start, end);
      setSelectedDate('');
      onDateChange(null);
    }
  };

  const clearFilters = () => {
    setSelectedDate('');
    setStartDate('');
    setEndDate('');
    onDateChange(null);
    onDateRangeChange(null, null);
  };

  return (
    <div className="space-y-4">
      {/* Quick Filters */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickFilter('today')}
        >
          Today
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickFilter('last7')}
        >
          Last 7 Days
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickFilter('thisMonth')}
        >
          This Month
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={clearFilters}
        >
          Clear
        </Button>
      </div>

      {/* Single Date Picker */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Specific Date</label>
        <Input
          type="date"
          value={selectedDate}
          onChange={(e) => handleSingleDateChange(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Date Range Picker */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Date Range</label>
        <div className="flex gap-2">
          <Input
            type="date"
            placeholder="Start date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="flex-1"
          />
          <Input
            type="date"
            placeholder="End date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="flex-1"
          />
          <Button
            onClick={handleDateRangeChange}
            disabled={!startDate || !endDate}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}