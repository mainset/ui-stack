import type { SurfaceRecipeProps } from '@mainset/ui-core';
import { ALERT__CLASS_NAME_CONFIG, cnx, surfaceRecipe } from '@mainset/ui-core';
import React from 'react';

import type { PolymorphicProps } from '../../../elements/utils/index.mjs';
import { CloseButton } from '../CloseButton/index.mjs';

const { baseClass: ALERT } = ALERT__CLASS_NAME_CONFIG;

type AlertElementType = 'div' | 'section' | 'li';

type AlertOwnProps = Pick<SurfaceRecipeProps, 'srfTheme' | 'srfVariant'> & {
  /** A short summary, above the message (`children`) */
  alrtTitle?: React.ReactNode;
  /**
   * Decorative: hidden from assistive tech. `null` for none
   * @default the icon of `srfTheme`, so the tone isn't told by color alone
   */
  alrtIcon?: React.ReactNode;
  /** Buttons / links at the inline end; under the text where the alert is narrow */
  alrtActions?: React.ReactNode;
  /** Shows a close button that calls it */
  alrtOnDismiss?: (() => void) | undefined;
  /** @default 'Dismiss' */
  alrtDismissLabel?: string | undefined;
};

type AlertProps<C extends AlertElementType = 'div'> = PolymorphicProps<
  'alrtAs',
  C,
  AlertOwnProps
>;

const ICON_PATH__BY_TONE = {
  info: <path d="M8 7.25v3.5M8 5.1v.05" />,
  success: <path d="M5.5 8.2l1.75 1.75L10.6 6.4" />,
  error: <path d="M8 5v3.5M8 10.9v.05" />,
};

/** An outlined circle with an i, a check or an exclamation mark; a triangle for `warning` */
function AlertIcon({ tone }: { tone: AlertOwnProps['srfTheme'] }) {
  return (
    <svg
      viewBox="0 0 16 16"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tone === 'warning' ? (
        <path d="M8 6v2.75M8 11v.05M7.1 2.4 1.6 11.9a1.05 1.05 0 0 0 .9 1.6h11a1.05 1.05 0 0 0 .9-1.6L8.9 2.4a1.05 1.05 0 0 0-1.8 0Z" />
      ) : (
        <>
          <circle cx="8" cy="8" r="6.25" />
          {tone === 'error' || tone === 'success'
            ? ICON_PATH__BY_TONE[tone]
            : ICON_PATH__BY_TONE.info}
        </>
      )}
    </svg>
  );
}

// Urgent tones interrupt the screen reader, others wait for a pause
const ROLE__BY_TONE: Partial<Record<string, 'alert'>> = {
  error: 'alert',
  warning: 'alert',
};

/**
 * A message in a tone: a soft surface with an icon, and an optional title, actions and close button.
 * `role` is `alert` for `error` / `warning` (announced right away), `status` otherwise.
 *
 * @example
 * <Alert srfTheme="warning" alrtTitle="Payment failed" alrtActions={<Button>Retry</Button>}>
 *   Your card was declined.
 * </Alert>
 */
function Alert<C extends AlertElementType = 'div'>({
  alrtAs,
  srfTheme = 'info',
  srfVariant = 'soft',
  alrtTitle,
  alrtIcon = <AlertIcon tone={srfTheme} />,
  alrtActions,
  alrtOnDismiss,
  alrtDismissLabel = 'Dismiss',

  role,
  className,
  children,
  ...props
}: AlertProps<C>) {
  const tone = srfTheme ?? 'info';

  return React.createElement(
    alrtAs || 'div',
    {
      role: role ?? ROLE__BY_TONE[tone] ?? 'status',
      className: cnx(
        className,
        ALERT,
        surfaceRecipe({ srfTheme: tone, srfVariant }),
      ),
      ...props,
    },
    alrtIcon && (
      <span className={`${ALERT}__icon`} aria-hidden="true">
        {alrtIcon}
      </span>
    ),
    <div className={`${ALERT}__body`}>
      <div className={`${ALERT}__content`}>
        {alrtTitle && <p className={`${ALERT}__title`}>{alrtTitle}</p>}
        {children && <div className={`${ALERT}__description`}>{children}</div>}
      </div>
      {alrtActions && <div className={`${ALERT}__actions`}>{alrtActions}</div>}
    </div>,
    alrtOnDismiss && (
      <CloseButton
        btnSize="sm"
        aria-label={alrtDismissLabel}
        onClick={alrtOnDismiss}
      />
    ),
  );
}

export { Alert };
export type { AlertElementType, AlertProps };
