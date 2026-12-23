import {
  Button,
  Dialog,
  Field,
  Menu,
  Popover,
  Tooltip,
} from '@mainset/react/components';
import { useOverlay, useToast } from '@mainset/react/containers';
import { Cluster, Input, Stack } from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';

const RENAME__DIALOG_ID = 'gallery-rename';

const OverlaysSection = () => {
  const renameDialog = useOverlay(RENAME__DIALOG_ID);
  const { toast } = useToast();

  return (
    <Stack layGapSize="lg">
      <Example title="Open them from here">
        <Cluster layGapSize="sm">
          <Button onClick={renameDialog.open}>Dialog</Button>
          <Menu>
            <Menu.Trigger>
              <Button>Menu</Button>
            </Menu.Trigger>
            <Menu.List>
              <Menu.Item>Duplicate</Menu.Item>
              <Menu.Item>Send a reminder</Menu.Item>
              <Menu.Item mnuIsDisabled>Mark as paid</Menu.Item>
              <Menu.Separator />
              <Menu.Item mnuTone="error">Void the invoice</Menu.Item>
            </Menu.List>
          </Menu>
          <Popover>
            <Popover.Trigger>
              <Button>Popover</Button>
            </Popover.Trigger>
            <Popover.Content aria-label="Filters">
              <Field fldLabel="Due before">
                <Input type="text" placeholder="31 Jan 2027" />
              </Field>
            </Popover.Content>
          </Popover>
          <Tooltip tipContent="Copies the public link">
            <Button>Tooltip</Button>
          </Tooltip>
          <Button
            onClick={() =>
              toast({
                tstTitle: 'Invoice sent',
                tstDescription: 'Studio Vlna will get it in a minute.',
                tstDuration: Infinity,
                tstAction: { label: 'Undo', onClick: () => undefined },
              })
            }
          >
            Toast
          </Button>
        </Cluster>
      </Example>

      <Dialog dlgId={RENAME__DIALOG_ID} dlgSize="sm">
        <Dialog.Header>
          <Dialog.Title>Rename the project</Dialog.Title>
          <Dialog.CloseButton />
        </Dialog.Header>
        <Dialog.Body>
          <Field fldLabel="Name" fldHint="Links to the old name keep working.">
            <Input defaultValue="storefront" />
          </Field>
        </Dialog.Body>
        <Dialog.Footer>
          <Button onClick={renameDialog.close}>Cancel</Button>
          <Button srfVariant="solid">Rename</Button>
        </Dialog.Footer>
      </Dialog>
    </Stack>
  );
};

export { OverlaysSection };
