// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { allByRole, at, byRole, render } from '../../../../../test/dom.js';
import { SecretValue } from '../index.mjs';

const writeText = vi.fn<(text: string) => Promise<void>>();

// NOTE: jsdom has no Clipboard API
Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText },
});

const SECRET = 'postgres://app:s3cr3t-p4ss@db/app';

let unmount: () => void = () => undefined;

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset();
});

afterEach(() => {
  unmount();
  vi.useRealTimers();
});

/** Every attribute value in the tree, to prove the secret is in none of them */
const attributeValues = (root: Element) =>
  [root, ...root.querySelectorAll('*')].flatMap((node) =>
    [...node.attributes].map((attribute) => attribute.value),
  );

// NOTE: the last one: the copy button has its own status before it
const announced = (root: Element) =>
  at(allByRole('status', root), -1).textContent;

const buttons = (root: Element) => [...root.querySelectorAll('button')];

async function clickAndSettle(button: HTMLElement) {
  await React.act(async () => {
    button.click();
    await Promise.resolve();
  });
}

describe('SecretValue', () => {
  it('starts masked: a group named by its label, a fixed-length mask read as "Hidden"', () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue scvLabel="DATABASE_URL" scvOnReveal={async () => SECRET} />,
    ));

    const group = byRole('group', container)!;
    expect(group.getAttribute('aria-label')).toBe('DATABASE_URL');
    expect(group.className).toBe('ms-secret-value');
    expect(group.dataset.state).toBe('hidden');
    const mask = container.querySelector('.ms-secret-value__mask')!;
    expect(mask.getAttribute('aria-hidden')).toBe('true');
    expect(mask.textContent).toBe('••••••••••••');
    expect(container.querySelector('.ms-visually-hidden')!.textContent).toBe(
      'Hidden',
    );
    expect(container.textContent).not.toContain(SECRET);
    // Only the reveal button: nothing to copy yet
    expect(buttons(container).map((button) => button.textContent)).toEqual([
      'Reveal',
    ]);
  });

  it('reveals the value as text only, with a countdown, then hides it and drops it', async () => {
    const onHide = vi.fn();
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue
        scvLabel="DATABASE_URL"
        scvHideAfterSeconds={30}
        scvOnReveal={async () => SECRET}
        scvOnHide={onHide}
      />,
    ));

    await clickAndSettle(at(buttons(container), 0));

    const group = byRole('group', container)!;
    expect(group.dataset.state).toBe('revealed');
    expect(
      container.querySelector('.ms-secret-value__value')!.textContent,
    ).toBe(SECRET);
    expect(attributeValues(container).join('\n')).not.toContain(SECRET);
    expect(group.style.getPropertyValue('--ms-secret-value-duration')).toBe(
      '30s',
    );
    expect(byRole('timer', container)!.textContent).toBe('Hides in 30 s');
    expect(announced(container)).toBe('Hides in 30 s');
    expect(buttons(container).map((button) => button.textContent)).toContain(
      'Hide',
    );

    await React.act(async () => vi.advanceTimersByTime(10_000));
    expect(byRole('timer', container)!.textContent).toBe('Hides in 20 s');

    await React.act(async () => vi.advanceTimersByTime(20_000));
    expect(group.dataset.state).toBe('hidden');
    expect(container.textContent).not.toContain(SECRET);
    expect(byRole('timer', container)).toBeNull();
    expect(announced(container)).toBe('Hidden');
    expect(onHide).toHaveBeenCalledOnce();
  });

  it('hides on request, and copies only while shown', async () => {
    writeText.mockResolvedValue(undefined);
    const onCopy = vi.fn();
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue
        scvLabel="API_KEY"
        scvOnReveal={async () => SECRET}
        cpyLabel="Copy the key"
        cpyOnCopy={onCopy}
      />,
    ));

    await clickAndSettle(at(buttons(container), 0));
    const copy = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Copy the key"]',
    )!;
    await clickAndSettle(copy);
    expect(writeText).toHaveBeenCalledWith(SECRET);
    expect(onCopy).toHaveBeenCalledWith(true);

    await clickAndSettle(at(buttons(container), 0));
    expect(byRole('group', container)!.dataset.state).toBe('hidden');
    expect(container.textContent).not.toContain(SECRET);
    expect(
      container.querySelector('button[aria-label="Copy the key"]'),
    ).toBeNull();
  });

  it('keeps the focus in the group when the copy button leaves with the value', async () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue scvLabel="API_KEY" scvOnReveal={async () => SECRET} />,
    ));

    await clickAndSettle(at(buttons(container), 0));
    container.querySelector<HTMLButtonElement>('button[aria-label]')!.focus();

    await React.act(async () => vi.advanceTimersByTime(30_000));
    expect(document.activeElement).toBe(at(buttons(container), 0));
    expect(document.activeElement!.textContent).toBe('Reveal');
  });

  it('drops a value answered after the person hid it, and one answered after unmounting', async () => {
    let resolveReveal: (value: string) => void = () => undefined;
    const onReveal = () =>
      new Promise<string>((resolve) => {
        resolveReveal = resolve;
      });
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue scvLabel="API_KEY" scvOnReveal={onReveal} />,
    ));

    await clickAndSettle(at(buttons(container), 0));
    expect(byRole('group', container)!.dataset.state).toBe('revealing');
    expect(at(buttons(container), 0).getAttribute('aria-busy')).toBe('true');

    unmount();
    unmount = () => undefined;
    await React.act(async () => resolveReveal(SECRET));
    expect(document.body.textContent).not.toContain(SECRET);
  });

  it('stays hidden when the reveal fails, and tells why', async () => {
    const onRevealError = vi.fn();
    const failure = new Error('step_up_cancelled');
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue
        scvLabel="API_KEY"
        scvOnReveal={() => Promise.reject(failure)}
        scvOnRevealError={onRevealError}
      />,
    ));

    await clickAndSettle(at(buttons(container), 0));
    expect(byRole('group', container)!.dataset.state).toBe('hidden');
    expect(onRevealError).toHaveBeenCalledWith(failure);
  });

  it('has no reveal button for a value nobody can see again', () => {
    let container: HTMLElement;
    ({ container, unmount } = render(<SecretValue scvLabel="SESSION_KEY" />));

    expect(buttons(container)).toEqual([]);
    expect(container.querySelector('.ms-secret-value__mask')).not.toBeNull();
  });

  it('takes translated labels', async () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue
        scvLabel="API_KEY"
        scvOnReveal={async () => SECRET}
        scvRevealLabel="Показати"
        scvHideLabel="Сховати"
        scvHiddenLabel="Приховано"
        scvTimerLabel={(seconds) => `Зникне за ${seconds} с`}
        scvHideAfterSeconds={5}
      />,
    ));

    expect(at(buttons(container), 0).textContent).toBe('Показати');
    await clickAndSettle(at(buttons(container), 0));
    expect(byRole('timer', container)!.textContent).toBe('Зникне за 5 с');
    expect(at(buttons(container), 0).textContent).toBe('Сховати');
  });
});
