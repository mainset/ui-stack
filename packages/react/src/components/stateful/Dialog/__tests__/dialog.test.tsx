// @vitest-environment jsdom
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  byRole,
  byText,
  click,
  nextFrame,
  press,
  render,
} from '../../../../../test/dom.js';
import { useOverlay } from '../../../../containers/MainSetContext/MainSetContext.mjs';
import { MainSetProvider } from '../../../../containers/MainSetContext/MainSetProvider.js';
import { Button } from '../../../stateless/Button/index.mjs';
import { Dialog, Drawer } from '../Dialog.js';
import { useDialog } from '../DialogContext.mjs';

function OpenButton({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const overlay = useOverlay(id);
  return <Button onClick={overlay.open}>{children}</Button>;
}

function CancelButton() {
  const { dismiss } = useDialog();
  return <Button onClick={dismiss}>Cancel</Button>;
}

function App({ children }: { children?: React.ReactNode }) {
  return (
    <MainSetProvider>
      <OpenButton id="settings">Open settings</OpenButton>
      <Dialog dlgId="settings" dlgSize="sm">
        <Dialog.Header>
          <Dialog.Title>Settings</Dialog.Title>
          <Dialog.CloseButton />
        </Dialog.Header>
        <Dialog.Body>
          <OpenButton id="confirm">Reset</OpenButton>
        </Dialog.Body>
        <Dialog.Footer>
          <CancelButton />
        </Dialog.Footer>
      </Dialog>
      <Dialog
        dlgId="confirm"
        dlgRole="alertdialog"
        aria-label="Reset everything?"
      >
        <Dialog.Body>
          <CancelButton />
        </Dialog.Body>
      </Dialog>
      {children}
    </MainSetProvider>
  );
}

type Step = 'form' | 'result' | null;

// A form in a dialog, and what came of it in a second one
function CreateInvite({
  hasResultField = false,
  onForm,
}: {
  /** The second dialog has a field that asks for the focus */
  hasResultField?: boolean;
  /** Hands out `setSteps`: which of the two dialogs are open */
  onForm?: (setSteps: (steps: Step[]) => void) => void;
}) {
  const [steps, setSteps] = React.useState<Step[]>([]);
  React.useEffect(() => onForm?.(setSteps), [onForm]);
  const close = () => setSteps([]);

  return (
    <MainSetProvider>
      <Button onClick={() => setSteps(['form'])}>Invite</Button>
      <Dialog
        dlgIsOpen={steps.includes('form')}
        dlgOnOpenChange={close}
        aria-label="Invite a person"
      >
        <Dialog.Body>
          <input aria-label="Email" autoFocus />
          <Button onClick={() => setSteps(['result'])}>Send</Button>
        </Dialog.Body>
      </Dialog>
      <Dialog
        dlgIsOpen={steps.includes('result')}
        dlgOnOpenChange={close}
        aria-label="The link"
      >
        <Dialog.Header>
          <Dialog.CloseButton />
        </Dialog.Header>
        <Dialog.Body>
          {hasResultField && <input aria-label="Link" autoFocus />}
        </Dialog.Body>
      </Dialog>
    </MainSetProvider>
  );
}

// NOTE: `<body>` by its tag: its text is the text of whatever is left on the page
const focusedName = () => {
  const node = document.activeElement!;

  return node === document.body
    ? '<body>'
    : (node.getAttribute('aria-label') ?? node.textContent);
};

let unmount: () => void = () => undefined;

afterEach(() => {
  unmount();
  vi.restoreAllMocks();
});

describe('Dialog', () => {
  it('opens by id from anywhere, named by its title, focus inside', async () => {
    ({ unmount } = render(<App />));
    expect(byRole('dialog')).toBeNull();

    const trigger = byText('Open settings').closest('button')!;
    trigger.focus();
    click(trigger);
    await nextFrame();

    const dialog = byRole('dialog')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.className).toBe('ms-dialog ms-dialog--size-sm');
    expect(dialog.parentElement!.className).toBe(
      'ms-overlay ms-overlay--placement-center',
    );
    expect(
      document.getElementById(dialog.getAttribute('aria-labelledby')!)!
        .textContent,
    ).toBe('Settings');
    // the close button is the first focusable node
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Close');
    expect(document.querySelector('.ms-backdrop--visible')).not.toBeNull();
    expect(document.body.style.overflow).toBe('hidden');

    press(document.activeElement!, 'Escape');
    expect(byRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.querySelector('.ms-backdrop--visible')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('gives the focus back to its trigger when a field inside took it with autoFocus', async () => {
    ({ unmount } = render(
      <MainSetProvider>
        <OpenButton id="rename">Rename</OpenButton>
        <Dialog dlgId="rename" aria-label="Rename">
          <Dialog.Body>
            <input aria-label="Name" autoFocus />
          </Dialog.Body>
        </Dialog>
      </MainSetProvider>,
    ));
    const trigger = byText('Rename').closest('button')!;
    trigger.focus();
    click(trigger);
    await nextFrame();
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Name');

    press(document.activeElement!, 'Escape');
    expect(byRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('stacks: Escape closes the top one, focus returns inside the one below', async () => {
    ({ unmount } = render(<App />));
    click(byText('Open settings').closest('button')!);
    await nextFrame();

    const reset = byText('Reset').closest('button')!;
    reset.focus();
    click(reset);
    await nextFrame();

    const alert = byRole('alertdialog')!;
    expect(alert.contains(document.activeElement)).toBe(true);

    // an alert dialog ignores backdrop clicks
    click(document.querySelector('.ms-backdrop')!);
    expect(byRole('alertdialog')).not.toBeNull();

    press(document.activeElement!, 'Escape');
    await nextFrame();
    expect(byRole('alertdialog')).toBeNull();
    expect(byRole('dialog')).not.toBeNull();
    expect(document.activeElement).toBe(reset);
  });

  describe('a dialog that gives way to a second one', () => {
    const openForm = async (
      props: React.ComponentProps<typeof CreateInvite> = {},
    ) => {
      ({ unmount } = render(<CreateInvite {...props} />));
      const trigger = byText('Invite').closest('button')!;
      trigger.focus();
      click(trigger);
      await nextFrame();
    };

    const send = async () => {
      byText('Send').closest('button')!.focus();
      click(byText('Send').closest('button')!);
      await nextFrame();
    };

    it('gives the focus back to the button that opened the first one', async () => {
      await openForm();
      expect(focusedName()).toBe('Email');
      await send();
      expect(focusedName()).toBe('Close');

      press(document.activeElement!, 'Escape');
      expect(byRole('dialog')).toBeNull();
      expect(focusedName()).toBe('Invite');
    });

    it('leaves the focus on the field of the second one that asked for it', async () => {
      await openForm({ hasResultField: true });
      await send();
      expect(focusedName()).toBe('Link');

      press(document.activeElement!, 'Escape');
      expect(focusedName()).toBe('Invite');
    });

    it('knows that button also when nothing had the focus in the first one', async () => {
      await openForm();
      (document.activeElement as HTMLElement).blur();
      expect(document.activeElement).toBe(document.body);
      click(byText('Send').closest('button')!);
      await nextFrame();

      press(document.activeElement!, 'Escape');
      expect(focusedName()).toBe('Invite');
    });

    it('doesn’t give it to the first one while that one still plays its exit animation', async () => {
      await openForm();
      const { getComputedStyle } = window;
      vi.spyOn(window, 'getComputedStyle').mockImplementation((node) =>
        Object.create(getComputedStyle(node), {
          animationName: { value: 'fade-out' },
        }),
      );
      await send();
      // The first one is still on the page, closing
      expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(2);

      press(document.activeElement!, 'Escape');
      expect(focusedName()).toBe('Invite');
    });

    it('keeps the focus in the one on top when the one below closes first', async () => {
      let setSteps: (steps: Step[]) => void = () => undefined;
      await openForm({
        onForm(set) {
          setSteps = set;
        },
      });
      React.act(() => setSteps(['form', 'result']));
      await nextFrame();
      expect(focusedName()).toBe('Close');

      React.act(() => setSteps(['result']));
      expect(focusedName()).toBe('Close');

      press(document.activeElement!, 'Escape');
      expect(focusedName()).toBe('Invite');
    });
  });

  it('closes on a backdrop click and with useDialog().dismiss', async () => {
    ({ unmount } = render(<App />));
    click(byText('Open settings').closest('button')!);
    click(document.querySelector('.ms-backdrop')!);
    expect(byRole('dialog')).toBeNull();

    click(byText('Open settings').closest('button')!);
    click(byText('Cancel').closest('button')!);
    expect(byRole('dialog')).toBeNull();
  });

  it('keeps Tab inside', async () => {
    ({ unmount } = render(<App />));
    click(byText('Open settings').closest('button')!);
    await nextFrame();

    const cancel = byText('Cancel').closest('button')!;
    cancel.focus();
    const event = press(cancel, 'Tab');
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Close');

    // Backwards from the first one to the last
    press(document.activeElement!, 'Tab', { shiftKey: true });
    expect(document.activeElement).toBe(cancel);

    // In between the browser moves it, and other keys are left alone
    byText('Reset').closest('button')!.focus();
    for (const key of ['Tab', 'a']) {
      expect(press(document.activeElement!, key).defaultPrevented).toBe(false);
    }

    expect(
      press(document.activeElement!, 'Tab', { shiftKey: true })
        .defaultPrevented,
    ).toBe(false);
  });

  it('has the focus itself when there’s nothing in it to focus, and Tab stays there', async () => {
    ({ unmount } = render(
      <MainSetProvider>
        <Dialog dlgIsOpen aria-label="Saving">
          <Dialog.Body>Wait a moment.</Dialog.Body>
        </Dialog>
      </MainSetProvider>,
    ));
    await nextFrame();
    expect(focusedName()).toBe('Saving');

    expect(press(document.activeElement!, 'Tab').defaultPrevented).toBe(true);
    expect(focusedName()).toBe('Saving');
  });

  it('is controlled with dlgIsOpen / dlgOnOpenChange', () => {
    const onOpenChange = vi.fn();
    ({ unmount } = render(
      <MainSetProvider>
        <Dialog
          dlgIsOpen
          dlgOnOpenChange={onOpenChange}
          aria-label="Controlled"
        >
          <Dialog.Body>Hi</Dialog.Body>
        </Dialog>
      </MainSetProvider>,
    ));

    press(document, 'Escape');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // still open: the caller owns the state
    expect(byRole('dialog')!.getAttribute('aria-label')).toBe('Controlled');
  });

  it('wraps its parts in a form with Dialog.Form: the footer submits the body', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    ({ unmount } = render(
      <MainSetProvider>
        <Dialog dlgIsOpen aria-label="Rename">
          <Dialog.Form onSubmit={onSubmit}>
            <Dialog.Body>
              <input name="name" defaultValue="Acme" />
            </Dialog.Body>
            <Dialog.Footer>
              <button type="submit">Save</button>
            </Dialog.Footer>
          </Dialog.Form>
        </Dialog>
      </MainSetProvider>,
    ));

    const form = byRole('dialog')!.querySelector('form')!;
    expect(form.className).toBe('ms-dialog__form');
    expect(form.querySelector('.ms-dialog__body input')).not.toBeNull();
    click(byText('Save')!);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('renders nothing on the server, even when open', () => {
    expect(
      renderToString(
        <MainSetProvider>
          <Dialog dlgIsOpen aria-label="Server">
            Hi
          </Dialog>
        </MainSetProvider>,
      ),
    ).not.toContain('Server');
  });
});

describe('Drawer', () => {
  it('sits at an edge, `end` by default', () => {
    ({ unmount } = render(
      <MainSetProvider>
        <Drawer drwIsOpen drwSize="lg" aria-label="Filters">
          <Drawer.Body>…</Drawer.Body>
        </Drawer>
      </MainSetProvider>,
    ));

    const drawer = byRole('dialog')!;
    expect(drawer.className).toBe(
      'ms-dialog ms-dialog--size-lg ms-dialog--drawer',
    );
    expect(drawer.parentElement!.className).toBe(
      'ms-overlay ms-overlay--placement-end',
    );
  });
});
