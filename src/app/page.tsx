'use client';

import { useApp } from '@/context/AppContext';
import { UploadZone } from '@/components/UploadZone';
import { Dashboard } from '@/components/Dashboard';

export default function Home() {
  const { state } = useApp();

  if (!state.parsedData && !state.isCreateMode) {
    return <UploadZone />;
  }

  return <Dashboard />;
}
