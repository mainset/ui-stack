import type React from 'react';

import type { AlertProps } from '../../components/stateless/Alert/index.mjs';

interface ToastOptions extends Pick<
  AlertProps,
  'srfTheme' | 'srfVariant' | 'alrtIcon'
> {
  /** Shows it again in place of the toast with the same id (e.g. "Saving…" → "Saved") */
  tstId?: string | undefined;
  tstTitle: React.ReactNode;
  tstDescription?: React.ReactNode;
  /** How long it stays, in ms; `Infinity` until dismissed. Paused while hovered / focused. @default 5000 */
  tstDuration?: number | undefined;
  /** One action button; clicking it also dismisses the toast */
  tstAction?: { label: React.ReactNode; onClick: () => void };
}

/** A toast in `state.ui.toast.byId` */
interface ToastEntry extends ToastOptions {
  tstId: string;
  /** Dismissed: it plays its exit animation, then the toast region removes it */
  isClosing: boolean;
  /** Bumped when shown again with the same id: restarts its timer */
  version: number;
}

export type { ToastEntry, ToastOptions };
