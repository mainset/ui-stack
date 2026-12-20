'use client';

import React from 'react';

type CopyStatus = 'idle' | 'copied' | 'failed';

interface UseCopyToClipboardOptions {
  /** How long `status` stays `copied` / `failed` before it's `idle` again, in ms @default 2000 */
  resetAfterMs?: number | undefined;
}

/**
 * Copies text with the Clipboard API. `copy(text)` resolves to whether it worked — it never
 * throws — and `status` tells it for `resetAfterMs`, for a "Copied" confirmation. Browsers
 * allow it in a secure context (https, localhost) and in answer to a user gesture (a click).
 *
 * @example
 * const { copy, status } = useCopyToClipboard();
 * <button onClick={() => copy(apiKey)}>{status === 'copied' ? 'Copied' : 'Copy'}</button>
 */
function useCopyToClipboard({
  resetAfterMs = 2000,
}: UseCopyToClipboardOptions = {}) {
  const [status, setStatus] = React.useState<CopyStatus>('idle');
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  React.useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const copy = React.useCallback(
    async (text: string) => {
      let isCopied = false;
      try {
        await navigator.clipboard.writeText(text);
        isCopied = true;
      } catch {
        // NOTE: no Clipboard API (an insecure context), or the browser refused
      }

      clearTimeout(timeoutRef.current);
      setStatus(isCopied ? 'copied' : 'failed');
      timeoutRef.current = setTimeout(() => setStatus('idle'), resetAfterMs);
      return isCopied;
    },
    [resetAfterMs],
  );

  return { copy, status };
}

export { useCopyToClipboard };
export type { CopyStatus, UseCopyToClipboardOptions };
