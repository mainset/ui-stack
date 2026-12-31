import {
  Button,
  CopyField,
  Dialog,
  Field,
  FormDialog,
} from '@mainset/react/components';
import { Input, Stack, TextSection } from '@mainset/react/elements';
import React from 'react';

const CALL__MS = 800;
const LONG_NAME =
  'kolvane_storefront_production_europe_frankfurt_read_only_reporting';

// The first call finds the name taken, the next one works
const createKey = async (name: FormDataEntryValue | null, isTaken: boolean) => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, CALL__MS);
  });
  if (isTaken) throw new Error(`You have a key named ${String(name)} already.`);

  return 'kv_live_7Qm2xV9pR4tLs8Wc1ZbN6yHd';
};

/** A form that fails once, then gives way to a second dialog with what it made */
const FormDialogExample = () => {
  const [isCreating, setIsCreating] = React.useState(false);
  const [createdKey, setCreatedKey] = React.useState<string | null>(null);
  const [isNameTaken, setIsNameTaken] = React.useState(true);
  const close = () => setCreatedKey(null);

  return (
    <>
      <Button
        onClick={() => {
          setIsNameTaken(true);
          setIsCreating(true);
        }}
      >
        Form
      </Button>

      <FormDialog
        fdlgIsOpen={isCreating}
        fdlgOnOpenChange={setIsCreating}
        fdlgTitle="Create a key"
        fdlgSubmitLabel="Create the key"
        fdlgErrorTitle="Not created"
        fdlgGetErrorText={(error) => (error as Error).message}
        fdlgOnSubmit={async (form) => {
          setIsNameTaken(false);
          setCreatedKey(await createKey(form.get('name'), isNameTaken));
        }}
      >
        <TextSection txtAs="p" txtColor="muted">
          An app of yours sends it with every request.
        </TextSection>
        <Field fldLabel="Name" fldHint="Only you see it.">
          <Input name="name" defaultValue={LONG_NAME} autoFocus />
        </Field>
        <Field fldLabel="Works until">
          <Input name="until" placeholder="31 Jan 2027" />
        </Field>
      </FormDialog>

      <Dialog
        dlgIsOpen={createdKey !== null}
        dlgOnOpenChange={close}
        dlgSize="sm"
      >
        <Dialog.Header>
          <Dialog.Title>Your new key</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Stack>
            <TextSection txtAs="p">
              Copy it now: it’s shown only this once.
            </TextSection>
            <CopyField cpfLabel="Key" cpfValue={createdKey ?? ''} />
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Button srfVariant="solid" onClick={close}>
            Done
          </Button>
        </Dialog.Footer>
      </Dialog>
    </>
  );
};

export { FormDialogExample };
