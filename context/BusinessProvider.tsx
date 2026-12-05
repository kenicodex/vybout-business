'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { businessService } from '@/services/businessService';
import { ApiError } from '@/lib/apiClient';
import type { MyBusiness } from '@/lib/api/types';

type BusinessStatus = 'loading' | 'ready' | 'error';

type BusinessContextValue = {
  status: BusinessStatus;
  error: string | null;
  // The business the dashboard is working on: the first business the caller belongs to.
  business: MyBusiness | null;
  reload: () => Promise<void>;
};

const BusinessContext = createContext<BusinessContextValue | null>(null);

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<BusinessStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [business, setBusiness] = useState<MyBusiness | null>(null);

  const reload = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const list = await businessService.listMine();
      setBusiness(list[0] ?? null);
      setStatus('ready');
    } catch (err) {
      setBusiness(null);
      setError(err instanceof ApiError ? err.message : 'Could not load your business.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => ({ status, error, business, reload }), [status, error, business, reload]);
  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
}

export function useBusiness(): BusinessContextValue {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error('useBusiness must be used inside <BusinessProvider>');
  return ctx;
}
