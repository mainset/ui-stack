'use client';

import React from 'react';

import { useMainSetStore } from '../MainSetContext/MainSetContext.mjs';
import type { ToastOptions } from './toast.types.mjs';

interface UseToastValue {
  /** Shows a toast; returns its id */
  toast: (options: ToastOptions) => string;
  dismissToast: (id: string) => void;
}

/**
 * Shows toasts from any place under the `MainSetProvider` (outside React: `store.toast.show()`).
 *
 * @example
 * const { toast } = useToast();
 * toast({ tstTitle: 'Saved', srfTheme: 'success' });
 * toast({
 *   tstTitle: 'Message archived',
 *   tstAction: { label: 'Undo', onClick: unarchive },
 * });
 */
function useToast(): UseToastValue {
  const store = useMainSetStore();

  return React.useMemo(
    () => ({ toast: store.toast.show, dismissToast: store.toast.dismiss }),
    [store],
  );
}

export { useToast };
export type { UseToastValue };
