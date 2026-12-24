'use client';

import React from 'react';

type CopyStatus = 'idle' | 'pending' | 'copied' | 'failed';

/** The text, or a function that gets it once it's asked for (an API call) */
type CopyText = string | (() => string | Promise<string>);

interface UseCopyToClipboardOptions {
  /** How long `status` stays `copied` / `failed` before it's `idle` again, in ms @default 2000 */
  resetAfterMs?: number;
}

/**
 * Copies a text that isn't there yet. Safari allows a write only within the click itself, so it's
 * given the promise of the text (a `ClipboardItem`) instead of the text once it arrives
 */
async function writeAwaitedText(getText: () => string | Promise<string>) {
  const { clipboard } = navigator;
  // NOTE: throws without a Clipboard API (an insecure context), before the text is asked for
  const canWriteItems = 'write' in clipboard && 'ClipboardItem' in window;
  const text = (async () => getText())();

  if (canWriteItems) {
    const blob = text.then(
      (value) => new Blob([value], { type: 'text/plain' }),
    );
    // NOTE: a failed text is reported once, by the `await text` below
    blob.catch(() => undefined);

    try {
      await clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      return;
    } catch {
      // An older Chrome takes no promises here: write the text itself
    }
  }

  await clipboard.writeText(await text);
}

/**
 * Copies text with the Clipboard API. `copy(text)` resolves to whether it worked — it never
 * throws — and `status` tells it for `resetAfterMs`, for a "Copied" confirmation. A function
 * gets the text when it's asked for (`copy(() => api.getToken())`), `pending` until it's there.
 * Browsers allow it in a secure context (https, localhost) and in answer to a user gesture (a
 * click).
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
    async (text: CopyText) => {
      clearTimeout(timeoutRef.current);

      let isCopied = false;
      try {
        if (typeof text === 'string') {
          await navigator.clipboard.writeText(text);
        } else {
          setStatus('pending');
          await writeAwaitedText(text);
        }

        isCopied = true;
      } catch {
        // NOTE: no Clipboard API, the browser refused, or the text never came
      }

      setStatus(isCopied ? 'copied' : 'failed');
      timeoutRef.current = setTimeout(() => setStatus('idle'), resetAfterMs);
      return isCopied;
    },
    [resetAfterMs],
  );

  return { copy, status };
}

export { useCopyToClipboard };
export type { CopyStatus, CopyText, UseCopyToClipboardOptions };
