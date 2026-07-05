'use client';

import { useRef } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store';

/**
 * Redux store provider for client components.
 * Wrapped around the app in the root layout.
 */
export function ReduxProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef(store);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
