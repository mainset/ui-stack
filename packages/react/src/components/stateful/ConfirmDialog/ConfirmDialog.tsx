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
  /** The question, e.g. "Delete the project?" */
  cfmTitle: React.ReactNode;
  /** What happens, and that it can't be undone */
  children?: React.ReactNode;
  /** The confirm button, e.g. "Delete" */
  cfmConfirmLabel: React.ReactNode;
  /** @default 'Cancel' */
  cfmCancelLabel?: React.ReactNode;
  /** The confirm button's tone @default 'error' */
  cfmTheme?: ButtonProps['srfTheme'] | undefined;
  /** Asks to type this (a project's name) before confirming — for the worst actions */
  cfmTypeToConfirm?: string | undefined;
  /** The label of that field @default 'Type “<cfmTypeToConfirm>” to confirm' */
  cfmTypeToConfirmLabel?: React.ReactNode;
  /** The action runs: the confirm button spins, nothing closes the dialog */
  cfmIsPending?: boolean | undefined;
  /** Why the action failed, shown above the content */
  cfmError?: React.ReactNode;
  cfmOnConfirm: () => void;
  /** Cancel, Escape or the close request — never while pending */
  cfmOnCancel: () => void;
}

/**
 * A destructive action, asked once more: an `alertdialog` (a backdrop click doesn't close it)
 * whose confirm button is in the error tone, with — for the worst actions — a name to type
 * first. Controlled: the app opens it, runs the action on `cfmOnConfirm`, and closes it.
 *
 * @example
 * <ConfirmDialog
 *   cfmIsOpen={isDeleting}
 *   cfmTitle="Delete the project?"
 *   cfmConfirmLabel="Delete"
 *   cfmTypeToConfirm={project.name}
 *   cfmIsPending={isPending}
 *   cfmError={error}
 *   cfmOnConfirm={deleteProject}
 *   cfmOnCancel={() => setIsDeleting(false)}
 * >
 *   Its deploys and data go with it. This can’t be undone.
 * </ConfirmDialog>
 */
function ConfirmDialog({
  cfmIsOpen,
  cfmTitle,
  children,
  cfmConfirmLabel,
  cfmCancelLabel = 'Cancel',
  cfmTheme = 'error',
  cfmTypeToConfirm,
  cfmTypeToConfirmLabel,
  cfmIsPending = false,
  cfmError,
  cfmOnConfirm,
  cfmOnCancel,
}: ConfirmDialogProps) {
  const [typed, setTyped] = React.useState('');

  // NOTE: a dialog opened again starts empty
  React.useEffect(() => {
    if (cfmIsOpen) setTyped('');
  }, [cfmIsOpen]);

  const isConfirmable =
    cfmTypeToConfirm === undefined || typed.trim() === cfmTypeToConfirm;
  const hasError =
    cfmError !== undefined && cfmError !== null && cfmError !== false;

  return (
    <Dialog
      dlgIsOpen={cfmIsOpen}
      dlgOnOpenChange={(isOpen) => {
        if (!isOpen && !cfmIsPending) cfmOnCancel();
      }}
      dlgRole="alertdialog"
      dlgSize="sm"
    >
      <Dialog.Form
        onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          if (isConfirmable && !cfmIsPending) cfmOnConfirm();
        }}
      >
        <Dialog.Header>
          <Dialog.Title>{cfmTitle}</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Stack>
            {hasError && <Alert srfTheme="error">{cfmError}</Alert>}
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
          <Button type="button" onClick={cfmOnCancel} disabled={cfmIsPending}>
            {cfmCancelLabel}
          </Button>
          <Button
            type="submit"
            srfTheme={cfmTheme}
            srfVariant="solid"
            btnIsPending={cfmIsPending}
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
