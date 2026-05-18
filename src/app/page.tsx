'use client';

import { useApp } from '@/context/AppContext';
import { UploadZone, LoadingSkeleton } from '@/components/UploadZone';
import { Dashboard } from '@/components/Dashboard';

export default function Home() {
  const { state } = useApp();

  if (state.isLoading) {
    return <LoadingSkeleton />;
  }

  if (!state.parsedData) {
    return <UploadZone />;
  }

  return <Dashboard />;
}
