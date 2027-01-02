'use client';

import { TOAST__CLASS_NAME_CONFIG } from '@mainset/ui-core';
import React from 'react';

import { Alert } from '../../components/stateless/Alert/index.mjs';
import { Button } from '../../components/stateless/Button/index.mjs';
import { VisuallyHidden } from '../../elements/VisuallyHidden/index.mjs';
import { usePresence } from '../../hooks/usePresence.mjs';
import {
  useMainSetState,
  useMainSetStore,
} from '../MainSetContext/MainSetContext.mjs';
import type { ToastEntry } from './toast.types.mjs';

const { baseClass: TOAST } = TOAST__CLASS_NAME_CONFIG;

const TOAST__DEFAULT_DURATION = 5000;

interface ToastItemProps {
  entry: ToastEntry;
  isPaused: boolean;
  dismissLabel: string | undefined;
  onDismiss: (id: string) => void;
  onRemove: (id: string) => void;
}

function ToastItem({
  entry,
  isPaused,
  dismissLabel,
  onDismiss,
  onRemove,
}: ToastItemProps) {
  const {
    tstId,
    tstTitle,
    tstDescription,
    tstDuration = TOAST__DEFAULT_DURATION,
    tstAction,
    isClosing,
    version,
    srfTheme = 'base',
    srfVariant,
    alrtIcon,
  } = entry;

  const ref = React.useRef<HTMLLIElement>(null);
  const { isMounted, state } = usePresence(!isClosing, ref);

  React.useEffect(() => {
    if (!isMounted) onRemove(tstId);
  }, [isMounted, onRemove, tstId]);

  // Time left, kept across pauses; reset when it's shown again
  const remainingRef = React.useRef(tstDuration);
  React.useLayoutEffect(() => {
    remainingRef.current = tstDuration;
  }, [tstDuration, version]);

  React.useEffect(() => {
    if (isClosing || isPaused || !Number.isFinite(remainingRef.current)) return;

    const startedAt = Date.now();
    const timeoutId = setTimeout(() => onDismiss(tstId), remainingRef.current);

    return () => {
      clearTimeout(timeoutId);
      remainingRef.current -= Date.now() - startedAt;
    };
  }, [isClosing, isPaused, onDismiss, tstId, version]);

  if (!isMounted) return null;

  return (
    <Alert
      alrtAs="li"
      ref={ref}
      // NOTE: announced by the provider's live region, not by the toast itself
      role="listitem"
      data-state={state}
      className={TOAST}
      srfTheme={srfTheme}
      srfVariant={srfVariant}
      alrtIcon={alrtIcon}
      alrtTitle={tstTitle}
      alrtActions={
        tstAction && (
          <Button
            btnSize="sm"
            onClick={() => {
              tstAction.onClick();
              onDismiss(tstId);
            }}
          >
            {tstAction.label}
          </Button>
        )
      }
      alrtOnDismiss={() => onDismiss(tstId)}
      alrtDismissLabel={dismissLabel}
    >
      {tstDescription}
    </Alert>
  );
}

interface ToastRegionProps {
  /** The name of the toast list for assistive tech @default 'Notifications' */
  toastRegionLabel?: string | undefined;
  /** The name of a toast's close button @default 'Dismiss' */
  toastDismissLabel?: string | undefined;
}

/**
 * The toasts of a `MainSetProvider` (`state.ui.toast`), newest last, in the block-end /
 * inline-end corner; rendered once, by the provider. Announces each one through a live region
 * that is always in the page (`assertive` for errors), as a region added along with its content
 * may not be read.
 */
function ToastRegion({
  toastRegionLabel = 'Notifications',
  toastDismissLabel,
}: ToastRegionProps) {
  const store = useMainSetStore();
  const { byId, ids, announcement } = useMainSetState(
    (state) => state.ui.toast,
  );
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFocusWithin, setIsFocusWithin] = React.useState(false);
  const isPaused = isHovered || isFocusWithin;

  const isUrgent = announcement?.options.srfTheme === 'error';
  const announcementContent = announcement && (
    // NOTE: a new key per toast replaces the node, so the same text is announced again
    <span key={announcement.key}>
      {announcement.options.tstTitle}
      {announcement.options.tstDescription && (
        <>. {announcement.options.tstDescription}</>
      )}
    </span>
  );

  return (
    <>
      <VisuallyHidden aria-live="polite" aria-atomic="true">
        {!isUrgent && announcementContent}
      </VisuallyHidden>
      <VisuallyHidden aria-live="assertive" aria-atomic="true">
        {isUrgent && announcementContent}
      </VisuallyHidden>
      {ids.length > 0 && (
        <ol
          className={`${TOAST}-region`}
          aria-label={toastRegionLabel}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocusWithin(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setIsFocusWithin(false);
          }}
        >
          {ids.map((id) => {
            const entry = byId[id];
            return (
              entry && (
                <ToastItem
                  key={id}
                  entry={entry}
                  isPaused={isPaused}
                  dismissLabel={toastDismissLabel}
                  onDismiss={store.toast.dismiss}
                  onRemove={store.toast.remove}
                />
              )
            );
          })}
        </ol>
      )}
    </>
  );
}

export { ToastRegion };
export type { ToastRegionProps };
