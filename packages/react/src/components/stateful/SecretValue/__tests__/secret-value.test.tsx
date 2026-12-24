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
    expect(
      buttons(container).map(
        (button) => button.getAttribute('aria-label') ?? button.textContent,
      ),
    ).toEqual(['Reveal', 'Copy']);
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

  it('hides on request', async () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue scvLabel="API_KEY" scvOnReveal={() => SECRET} />,
    ));

    await clickAndSettle(at(buttons(container), 0));
    expect(container.textContent).toContain(SECRET);

    await clickAndSettle(at(buttons(container), 0));
    expect(byRole('group', container)!.dataset.state).toBe('hidden');
    expect(container.textContent).not.toContain(SECRET);
  });

  it('copies it, shown or not, without showing it', async () => {
    writeText.mockResolvedValue(undefined);
    const onReveal = vi.fn(async () => SECRET);
    const onCopy = vi.fn();
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue
        scvLabel="API_KEY"
        scvOnReveal={onReveal}
        cpyLabel="Copy the key"
        cpyOnCopy={onCopy}
      />,
    ));
    const copy = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Copy the key"]',
    )!;

    await clickAndSettle(copy);
    expect(writeText).toHaveBeenCalledWith(SECRET);
    expect(onCopy).toHaveBeenCalledWith(true);
    expect(byRole('group', container)!.dataset.state).toBe('hidden');
    expect(container.textContent).not.toContain(SECRET);

    // Once it's shown it copies what's there
    await clickAndSettle(at(buttons(container), 0));
    await clickAndSettle(copy);
    expect(onReveal).toHaveBeenCalledTimes(2);
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it('without a timer it stays until the person hides it', async () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <SecretValue
        scvLabel="API_KEY"
        scvOnReveal={() => SECRET}
        scvHideAfterSeconds={null}
      />,
    ));

    await clickAndSettle(at(buttons(container), 0));
    expect(byRole('timer', container)).toBeNull();
    expect(announced(container)).toBe('Shown');
    expect(
      byRole('group', container)!.style.getPropertyValue(
        '--ms-secret-value-duration',
      ),
    ).toBe('');

    await React.act(async () => vi.advanceTimersByTime(600_000));
    expect(container.textContent).toContain(SECRET);
  });

  it('drops a value answered after unmounting', async () => {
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

    await clickAndSettle(at(buttons(container), 1));
    expect(onRevealError).toHaveBeenCalledTimes(2);
    expect(at(buttons(container), 1).getAttribute('aria-label')).toBe(
      'Copy failed',
    );
  });

  it('has no buttons for a value nobody can see again', () => {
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
