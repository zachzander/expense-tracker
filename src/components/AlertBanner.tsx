'use client';

import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AlertBannerProps {
  limitStatus: 'ok' | 'warning' | 'blocked';
  message?: string;
}

export default function AlertBanner({ limitStatus, message }: AlertBannerProps) {
  if (limitStatus === 'ok') {
    return null;
  }

  const isWarning = limitStatus === 'warning';

  return (
    <Alert variant={isWarning ? "default" : "destructive"}>
      <AlertDescription>
        {isWarning ? '⚠️' : '🚫'} {message || (isWarning ? 'Approaching daily limit...' : 'Daily limit reached...')}
      </AlertDescription>
    </Alert>
  );
}
