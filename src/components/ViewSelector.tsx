'use client';

import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ViewSelectorProps {
  selectedView: 'daily' | 'weekly' | 'monthly';
  onViewChange: (view: 'daily' | 'weekly' | 'monthly') => void;
}

export default function ViewSelector({ selectedView, onViewChange }: ViewSelectorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">View</label>
      <Tabs value={selectedView} onValueChange={(value) => onViewChange(value as 'daily' | 'weekly' | 'monthly')}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
