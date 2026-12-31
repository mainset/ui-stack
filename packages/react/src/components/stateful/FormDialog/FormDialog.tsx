'use client';

import React from 'react';

import { Stack } from '../../../elements/Stack/index.mjs';
import { Alert } from '../../stateless/Alert/index.mjs';
import type { ButtonProps } from '../../stateless/Button/index.mjs';
import { Button } from '../../stateless/Button/index.mjs';
import type { DialogFormProps, DialogProps } from '../Dialog/index.mjs';
import { Dialog } from '../Dialog/index.mjs';

type FormDialogProps = Omit<DialogFormProps, 'onSubmit'> & {
  /** Controlled. The fields mount when it opens, so each time starts from their default values */
  fdlgIsOpen: boolean;
  /**
   * Asks to close (`false`): Cancel, the ×, Escape, a backdrop click, and once the promise of
   * `fdlgOnSubmit` is done; never while pending
   */
  fdlgOnOpenChange: (isOpen: boolean) => void;
  /**
   * Gets the fields by their `name`. Return the call's promise and the dialog does the rest: the
   * submit button is pending until it settles, then the dialog closes, or stays open and tells why
   * it failed. Return nothing, or pass `fdlgIsPending` or `fdlgError`, and the rest is yours,
   * closing it too
   */
  fdlgOnSubmit: (form: FormData) => unknown;
  /** Names the dialog, e.g. "Rename the project" */
  fdlgTitle: React.ReactNode;
  /** The fields, and what they are for */
  children?: React.ReactNode;
  /** The submit button: the action's own verb, e.g. "Rename" */
  fdlgSubmitLabel: React.ReactNode;
  /** @default 'Cancel' */
  fdlgCancelLabel?: React.ReactNode;
  /** The accessible name of the × @default 'Close' */
  fdlgCloseLabel?: string | undefined;
  /** The submit button's tone */
  fdlgTheme?: ButtonProps['srfTheme'] | undefined;
  /** @default 'sm' */
  fdlgSize?: DialogProps['dlgSize'] | undefined;
  /**
   * `alertdialog` for a question to answer: it has no ×, and a backdrop click doesn't close it
   * @default 'dialog'
   */
  fdlgRole?: DialogProps['dlgRole'] | undefined;
  /** Nothing to submit yet, e.g. no option to choose from */
  fdlgIsSubmitDisabled?: boolean | undefined;
  /**
   * What to say when the promise fails, above the fields; `null` says nothing (the person
   * cancelled a step of it). Report the error here too
   * @default () => 'Something went wrong. Try again.'
   */
  fdlgGetErrorText?: ((error: unknown) => React.ReactNode) | undefined;
  /** The call runs, when you keep that yourself: the submit button is pending */
  fdlgIsPending?: boolean | undefined;
  /** Why the call failed, when you keep that yourself. A field's own error goes on its `Field` */
  fdlgError?: React.ReactNode;
  /** A short summary above the error, when it takes more than a sentence */
  fdlgErrorTitle?: React.ReactNode;
};

const defaultErrorText = () => 'Something went wrong. Try again.';

/**
 * A dialog that is a form: why it failed, the fields, Cancel and the submit button. Return the
 * call's promise from `fdlgOnSubmit` and it waits, closes or tells the error by itself; while it
 * waits nothing closes it, so nobody wonders whether it was saved.
 *
 * @example
 * <FormDialog
 *   fdlgIsOpen={isRenaming}
 *   fdlgOnOpenChange={setIsRenaming}
 *   fdlgTitle="Rename the project"
 *   fdlgSubmitLabel="Rename"
 *   fdlgOnSubmit={(form) => api.renameProject(project.id, form.get('name'))}
 * >
 *   <Field fldLabel="Name">
 *     <Input name="name" defaultValue={project.name} autoFocus />
 *   </Field>
 * </FormDialog>
 */
function FormDialog({
  fdlgIsOpen,
  fdlgOnOpenChange,
  fdlgOnSubmit,
  fdlgTitle,
  children,
  fdlgSubmitLabel,
  fdlgCancelLabel = 'Cancel',
  fdlgCloseLabel = 'Close',
  fdlgTheme,
  fdlgSize = 'sm',
  fdlgRole = 'dialog',
  fdlgIsSubmitDisabled = false,
  fdlgGetErrorText = defaultErrorText,
  fdlgIsPending,
  fdlgError,
  fdlgErrorTitle,
  ...props
}: FormDialogProps) {
  const [isRunning, setIsRunning] = React.useState(false);
  const [failure, setFailure] = React.useState<React.ReactNode>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);

  // NOTE: a dialog opened again starts without the last failure
  React.useEffect(() => {
    if (fdlgIsOpen) setFailure(null);
  }, [fdlgIsOpen]);

  const isPending = fdlgIsPending || isRunning;
  // An app that keeps the error catches it, so its promise is fulfilled even when the call
  // failed: closing on it would hide why
  const isKeptByApp = fdlgIsPending !== undefined || fdlgError !== undefined;
  const error = fdlgError || failure;
  const hasError = Boolean(error);

  // The error is above the fields: a long form on a phone is scrolled past it.
  // NOTE: by whether there is one, not by the error: that's a new element with every render
  React.useEffect(() => {
    if (hasError && !isPending && bodyRef.current)
      bodyRef.current.scrollTop = 0;
  }, [hasError, isPending]);

  const submit = async (form: FormData) => {
    const result = fdlgOnSubmit(form);
    if (isKeptByApp || !(result instanceof Promise)) return;

    setFailure(null);
    setIsRunning(true);
    try {
      await result;
      fdlgOnOpenChange(false);
    } catch (reason) {
      setFailure(fdlgGetErrorText(reason));
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Dialog
      dlgIsOpen={fdlgIsOpen}
      dlgOnOpenChange={(isOpen) => {
        if (!isOpen && !isPending) fdlgOnOpenChange(false);
      }}
      dlgRole={fdlgRole}
      dlgSize={fdlgSize}
    >
      <Dialog.Form
        {...props}
        onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          if (!fdlgIsSubmitDisabled && !isPending)
            submit(new FormData(event.currentTarget));
        }}
      >
        <Dialog.Header>
          <Dialog.Title>{fdlgTitle}</Dialog.Title>
          {fdlgRole !== 'alertdialog' && (
            <Dialog.CloseButton
              aria-label={fdlgCloseLabel}
              disabled={isPending}
            />
          )}
        </Dialog.Header>
        <Dialog.Body ref={bodyRef}>
          <Stack>
            {hasError && (
              <Alert srfTheme="error" alrtTitle={fdlgErrorTitle}>
                {error}
              </Alert>
            )}
            {children}
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Button onClick={() => fdlgOnOpenChange(false)} disabled={isPending}>
            {fdlgCancelLabel}
          </Button>
          <Button
            type="submit"
            srfTheme={fdlgTheme}
            srfVariant="solid"
            btnIsPending={isPending}
            disabled={fdlgIsSubmitDisabled}
          >
            {fdlgSubmitLabel}
          </Button>
        </Dialog.Footer>
      </Dialog.Form>
    </Dialog>
  );
}

export { FormDialog };
export type { FormDialogProps };
