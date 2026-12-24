'use client';

import { SECRET_VALUE__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import type { SecretValueState } from '@mainset/ui-core';
import React from 'react';

import { VisuallyHidden } from '../../../elements/VisuallyHidden/index.mjs';
import { Button } from '../../stateless/Button/index.mjs';
import type { CopyButtonProps } from '../CopyButton/index.mjs';
import { CopyButton } from '../CopyButton/index.mjs';

const { baseClass: SECRET_VALUE } = SECRET_VALUE__CLASS_NAME_CONFIG;

// NOTE: always the same length: the mask must not tell how long the value is
const MASK = '••••••••••••';
// Often enough that the shown seconds never lag a whole second behind
const TICK_MS = 250;

type SecretValueProps = Omit<React.ComponentPropsWithRef<'div'>, 'children'> &
  Pick<CopyButtonProps, 'cpyCopiedLabel' | 'cpyFailedLabel' | 'cpyOnCopy'> & {
    /** What the value is, e.g. "DATABASE_PASSWORD": the group's accessible name */
    scvLabel: string;
    /**
     * Gets the value when the person asks to see or copy it: the value itself, or a promise of it
     * (an API call, a step-up). Without it there are no buttons: a value nobody can see again
     */
    scvOnReveal?: (() => string | Promise<string>) | undefined;
    /** Seconds the value stays shown before it hides itself; `null`: until it's hidden @default 30 */
    scvHideAfterSeconds?: number | null | undefined;
    /** @default 'Reveal' */
    scvRevealLabel?: string | undefined;
    /** @default 'Hide' */
    scvHideLabel?: string | undefined;
    /** Read in place of the mask, and announced when the value hides @default 'Hidden' */
    scvHiddenLabel?: string | undefined;
    /** Announced when the value appears, where it has no timer @default 'Shown' */
    scvShownLabel?: string | undefined;
    /**
     * The time left, shown beside the value and announced once when it appears
     * @default (seconds) => `Hides in ${seconds} s`
     */
    scvTimerLabel?: ((seconds: number) => string) | undefined;
    /** `scvOnReveal` failed (or the person cancelled it): the value stays hidden. Without it, the error is thrown */
    scvOnRevealError?: ((error: unknown) => void) | undefined;
    /** The value was hidden: by the timer or by the person */
    scvOnHide?: (() => void) | undefined;
    /** The copy button's accessible name @default 'Copy' */
    cpyLabel?: string | undefined;
  };

interface ShownValue {
  value: string;
  /** `null`: until the person hides it */
  hidesAt: number | null;
}

const defaultTimerLabel = (seconds: number) => `Hides in ${seconds} s`;

/**
 * A secret shown on request, never longer than it has to be: masked until the person reveals it
 * (`scvOnReveal` gets it then), shown as text with a visible countdown, and hidden again after
 * `scvHideAfterSeconds` — the value is dropped from state, not just covered. The copy button
 * copies it without showing it. The value never goes into an attribute (no `title`, no input
 * `value`), and the mask has one length whatever the value's. Give it a `key` of the secret's
 * version, so a new value can't show the old one.
 *
 * @example
 * <SecretValue
 *   key={secret.version}
 *   scvLabel={secret.name}
 *   scvOnReveal={secret.revealable ? () => api.reveal(secret.name) : undefined}
 *   scvOnRevealError={showError}
 * />
 */
function SecretValue({
  scvLabel,
  scvOnReveal,
  scvHideAfterSeconds = 30,
  scvRevealLabel = 'Reveal',
  scvHideLabel = 'Hide',
  scvHiddenLabel = 'Hidden',
  scvShownLabel = 'Shown',
  scvTimerLabel = defaultTimerLabel,
  scvOnRevealError,
  scvOnHide,
  cpyLabel = 'Copy',
  cpyCopiedLabel,
  cpyFailedLabel,
  cpyOnCopy,

  className,
  style,
  ...props
}: SecretValueProps) {
  const hideAfterSeconds =
    scvHideAfterSeconds === null
      ? null
      : Math.max(1, Math.round(scvHideAfterSeconds));
  const [state, setState] = React.useState<SecretValueState>('hidden');
  const [shown, setShown] = React.useState<ShownValue | null>(null);
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState('');

  const hide = () => {
    setShown(null);
    setState('hidden');
    setAnnouncement(scvHiddenLabel);
    scvOnHide?.();
  };

  const expire = React.useEffectEvent(hide);

  const reveal = async () => {
    if (!scvOnReveal) return;

    setState('revealing');
    setAnnouncement('');

    let value: string;
    try {
      value = await scvOnReveal();
    } catch (error) {
      setState('hidden');
      if (!scvOnRevealError) throw error;
      scvOnRevealError(error);
      return;
    }

    setShown({
      value,
      hidesAt:
        hideAfterSeconds === null ? null : Date.now() + hideAfterSeconds * 1000,
    });
    setSecondsLeft(hideAfterSeconds ?? 0);
    setState('revealed');
    setAnnouncement(
      hideAfterSeconds === null
        ? scvShownLabel
        : scvTimerLabel(hideAfterSeconds),
    );
  };

  // The value for the copy button while it's hidden: copied, never shown
  const getHiddenValue = async () => {
    try {
      return (await scvOnReveal?.()) ?? '';
    } catch (error) {
      scvOnRevealError?.(error);
      throw error;
    }
  };

  // The countdown, by the clock: a background tab's timers are throttled, so each tick (and the
  // page becoming visible again) checks the time left instead of counting ticks
  React.useEffect(() => {
    const hidesAt = shown?.hidesAt;
    if (!hidesAt) return undefined;

    const tick = () => {
      const left = Math.ceil((hidesAt - Date.now()) / 1000);
      if (left <= 0) expire();
      else setSecondsLeft(left);
    };

    const interval = setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [shown]);

  return (
    <div
      role="group"
      aria-label={scvLabel}
      className={cnx(className, SECRET_VALUE)}
      data-state={state}
      style={
        {
          ...style,
          ...(hideAfterSeconds !== null && {
            '--ms-secret-value-duration': `${hideAfterSeconds}s`,
          }),
        } as React.CSSProperties
      }
      {...props}
    >
      {/* NOTE: `translate="no"`: a page translator must never rewrite a key */}
      <span className={`${SECRET_VALUE}__value`} translate="no">
        {shown ? (
          shown.value
        ) : (
          <>
            <span className={`${SECRET_VALUE}__mask`} aria-hidden="true">
              {MASK}
            </span>
            <VisuallyHidden>{scvHiddenLabel}</VisuallyHidden>
          </>
        )}
      </span>
      {shown?.hidesAt && (
        <span className={`${SECRET_VALUE}__timer`} role="timer">
          {scvTimerLabel(secondsLeft)}
        </span>
      )}
      {scvOnReveal && (
        <>
          <Button
            btnSize="sm"
            btnIsPending={state === 'revealing'}
            onClick={shown ? hide : reveal}
          >
            {shown ? scvHideLabel : scvRevealLabel}
          </Button>
          <CopyButton
            cpyText={shown ? shown.value : getHiddenValue}
            cpyLabel={cpyLabel}
            cpyCopiedLabel={cpyCopiedLabel}
            cpyFailedLabel={cpyFailedLabel}
            cpyOnCopy={cpyOnCopy}
            btnIsIcon
            btnSize="sm"
          />
        </>
      )}
      {/* NOTE: told once when the value appears and when it hides, not every second */}
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </div>
  );
}

export { SecretValue };
export type { SecretValueProps };
