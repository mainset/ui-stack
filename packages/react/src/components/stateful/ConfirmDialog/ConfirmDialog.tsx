'use client';

import React from 'react';

import { Input } from '../../../elements/Input/index.mjs';
import { Stack } from '../../../elements/Stack/index.mjs';
import { Alert } from '../../stateless/Alert/index.mjs';
import type { ButtonProps } from '../../stateless/Button/index.mjs';
import { Button } from '../../stateless/Button/index.mjs';
import { Field } from '../../stateless/Field/index.mjs';
import { Dialog } from '../Dialog/index.mjs';

interface ConfirmDialogProps {
  /** Controlled: open while the action waits for an answer */
  cfmIsOpen: boolean;
  /**
   * Asks to close (`false`): Cancel, Escape, and once the promise of `cfmOnConfirm` is done; never
   * while pending
   */
  cfmOnOpenChange: (isOpen: boolean) => void;
  /**
   * Runs the action. Return its promise and the dialog does the rest: the confirm button is
   * pending until it settles, then the dialog closes, or stays open and tells why it failed.
   * Return nothing, or pass `cfmIsPending` or `cfmError`, and the rest is yours, closing it too
   */
  cfmOnConfirm: () => unknown;
  /** The question, e.g. "Delete the project?" */
  cfmTitle: React.ReactNode;
  /** What happens, and whether it can be undone */
  children?: React.ReactNode;
  /** The confirm button: the action's own verb, e.g. "Delete" */
  cfmConfirmLabel: React.ReactNode;
  /** @default 'Cancel' */
  cfmCancelLabel?: React.ReactNode;
  /** The confirm button's tone @default 'error' */
  cfmTheme?: ButtonProps['srfTheme'] | undefined;
  /** Asks to type this (a project's name) before confirming — for the worst actions */
  cfmTypeToConfirm?: string | undefined;
  /** The label of that field @default 'Type “<cfmTypeToConfirm>” to confirm' */
  cfmTypeToConfirmLabel?: React.ReactNode;
  /**
   * What to say when the promise fails, shown above the content; `null` says nothing (the person
   * cancelled a step of it). Report the error here too
   * @default () => 'Something went wrong. Try again.'
   */
  cfmGetErrorText?: ((error: unknown) => React.ReactNode) | undefined;
  /** The action runs, when you keep that yourself: the confirm button is pending */
  cfmIsPending?: boolean | undefined;
  /** Why the action failed, when you keep that yourself */
  cfmError?: React.ReactNode;
}

const defaultErrorText = () => 'Something went wrong. Try again.';

/**
 * An action worth a second thought, asked once more: an `alertdialog` (a backdrop click doesn't
 * close it) whose confirm button is in the error tone, with — for the worst actions — a name to
 * type first. Return the action's promise from `cfmOnConfirm` and it waits, closes or tells the
 * error by itself.
 *
 * @example
 * <ConfirmDialog
 *   cfmIsOpen={isDeleting}
 *   cfmOnOpenChange={setIsDeleting}
 *   cfmTitle="Delete the project?"
 *   cfmConfirmLabel="Delete"
 *   cfmTypeToConfirm={project.name}
 *   cfmOnConfirm={() => api.deleteProject(project.id)}
 * >
 *   Its deploys and data go with it. This can’t be undone.
 * </ConfirmDialog>
 */
function ConfirmDialog({
  cfmIsOpen,
  cfmOnOpenChange,
  cfmOnConfirm,
  cfmTitle,
  children,
  cfmConfirmLabel,
  cfmCancelLabel = 'Cancel',
  cfmTheme = 'error',
  cfmTypeToConfirm,
  cfmTypeToConfirmLabel,
  cfmGetErrorText = defaultErrorText,
  cfmIsPending,
  cfmError,
}: ConfirmDialogProps) {
  const [typed, setTyped] = React.useState('');
  const [isRunning, setIsRunning] = React.useState(false);
  const [failure, setFailure] = React.useState<React.ReactNode>(null);

  // NOTE: a dialog opened again starts empty
  React.useEffect(() => {
    if (!cfmIsOpen) return;

    setTyped('');
    setFailure(null);
  }, [cfmIsOpen]);

  const isPending = cfmIsPending || isRunning;
  // An app that keeps the error catches it, so its promise is fulfilled even when the action
  // failed: closing on it would hide why
  const isKeptByApp = cfmIsPending !== undefined || cfmError !== undefined;
  const isConfirmable =
    cfmTypeToConfirm === undefined || typed.trim() === cfmTypeToConfirm;
  const error = cfmError || failure;

  const confirm = async () => {
    const result = cfmOnConfirm();
    if (isKeptByApp || !(result instanceof Promise)) return;

    setFailure(null);
    setIsRunning(true);
    try {
      await result;
      cfmOnOpenChange(false);
    } catch (reason) {
      setFailure(cfmGetErrorText(reason));
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Dialog
      dlgIsOpen={cfmIsOpen}
      dlgOnOpenChange={(isOpen) => {
        if (!isOpen && !isPending) cfmOnOpenChange(false);
      }}
      dlgRole="alertdialog"
      dlgSize="sm"
    >
      <Dialog.Form
        onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          if (isConfirmable && !isPending) confirm();
        }}
      >
        <Dialog.Header>
          <Dialog.Title>{cfmTitle}</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Stack>
            {error && <Alert srfTheme="error">{error}</Alert>}
            {children}
            {cfmTypeToConfirm !== undefined && (
              <Field
                fldLabel={
                  cfmTypeToConfirmLabel ??
                  `Type “${cfmTypeToConfirm}” to confirm`
                }
              >
                <Input
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
              </Field>
            )}
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Button onClick={() => cfmOnOpenChange(false)} disabled={isPending}>
            {cfmCancelLabel}
          </Button>
          <Button
            type="submit"
            srfTheme={cfmTheme}
            srfVariant="solid"
            btnIsPending={isPending}
            disabled={!isConfirmable}
          >
            {cfmConfirmLabel}
          </Button>
        </Dialog.Footer>
      </Dialog.Form>
    </Dialog>
  );
}

export { ConfirmDialog };
export type { ConfirmDialogProps };
