'use client';

import React from 'react';

/** Runs {onReset} when the form of the input in {ref} is reset (`form.reset()`, a reset button) */
function useFormReset(
  ref: React.RefObject<HTMLInputElement | null>,
  onReset: () => void,
) {
  const reset = React.useEffectEvent(onReset);

  React.useEffect(() => {
    // NOTE: on the document, the last to know: a form may cancel its reset
    const handleReset = (event: Event) => {
      if (!event.defaultPrevented && event.target === ref.current?.form)
        reset();
    };

    document.addEventListener('reset', handleReset);
    return () => document.removeEventListener('reset', handleReset);
  }, [ref]);
}

export { useFormReset };
