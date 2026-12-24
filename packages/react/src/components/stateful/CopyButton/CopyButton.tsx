'use client';

import React from 'react';

import { VisuallyHidden } from '../../../elements/VisuallyHidden/index.mjs';
import type { CopyText } from '../../../hooks/useCopyToClipboard.mjs';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard.mjs';
import type { ButtonProps } from '../../stateless/Button/index.mjs';
import { Button } from '../../stateless/Button/index.mjs';

type CopyButtonProps = Omit<
  ButtonProps<'button'>,
  'btnAs' | 'btnIsPending' | 'onClick' | 'children'
> & {
  /** The text it copies, or a function that gets it on the click (the button is pending then) */
  cpyText: CopyText;
  /** @default 'Copy' */
  cpyLabel?: string | undefined;
  /** Shown (and announced) for a moment after copying @default 'Copied' */
  cpyCopiedLabel?: string | undefined;
  /** Shown (and announced) when the browser refused @default 'Copy failed' */
  cpyFailedLabel?: string | undefined;
  /** After every attempt — e.g. to log that a secret was copied */
  cpyOnCopy?: ((isCopied: boolean) => void) | undefined;
};

const ICON_PROPS = {
  viewBox: '0 0 16 16',
  'aria-hidden': true,
  focusable: false,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const COPY_ICON = (
  <svg {...ICON_PROPS}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
    <path d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" />
  </svg>
);

const COPIED_ICON = (
  <svg {...ICON_PROPS}>
    <path d="M3 8.5l3 3 7-7" />
  </svg>
);

/**
 * A button that copies `cpyText`, then says "Copied" for a moment — on the button and to
 * screen readers (a polite status). With `btnIsIcon` the label becomes its `aria-label`.
 *
 * @example <CopyButton cpyText={apiKey} cpyLabel="Copy key" btnSize="sm" />
 */
function CopyButton({
  cpyText,
  cpyLabel = 'Copy',
  cpyCopiedLabel = 'Copied',
  cpyFailedLabel = 'Copy failed',
  cpyOnCopy,
  btnIsIcon,
  btnIconStart,
  ...props
}: CopyButtonProps) {
  const { copy, status } = useCopyToClipboard();
  const label = {
    idle: cpyLabel,
    pending: cpyLabel,
    copied: cpyCopiedLabel,
    failed: cpyFailedLabel,
  }[status];
  const icon = status === 'copied' ? COPIED_ICON : COPY_ICON;

  return (
    <>
      <Button
        type="button"
        {...props}
        btnIsIcon={btnIsIcon}
        btnIsPending={status === 'pending'}
        btnIconStart={btnIsIcon ? undefined : (btnIconStart ?? icon)}
        aria-label={btnIsIcon ? label : undefined}
        onClick={async () => {
          // NOTE: not `cpyOnCopy?.(await copy())` — an optional call skips its arguments
          const isCopied = await copy(cpyText);
          cpyOnCopy?.(isCopied);
        }}
      >
        {btnIsIcon ? icon : label}
      </Button>
      {/* NOTE: next to the button, not in it — a button's content is presentational */}
      <VisuallyHidden role="status">
        {status === 'copied' || status === 'failed' ? label : ''}
      </VisuallyHidden>
    </>
  );
}

export { CopyButton };
export type { CopyButtonProps };
