// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  allByRole,
  at,
  byRole,
  byText,
  click,
  press,
  render,
  typeText,
} from '../../../../../test/dom.js';
import { MainSetProvider } from '../../../../containers/MainSetContext/MainSetProvider.js';
import { Field } from '../../../stateless/Field/index.mjs';
import { Dialog } from '../../Dialog/index.mjs';
import type { ComboboxOption } from '../index.mjs';
import { Combobox } from '../index.mjs';

const REGIONS: ComboboxOption[] = [
  { value: 'waw', label: 'Warsaw', group: 'Europe' },
  { value: 'fra', label: 'Frankfurt', group: 'Europe' },
  { value: 'mma', label: 'Malmö', group: 'Europe' },
  { value: 'yul', label: 'Montréal', group: 'America', isDisabled: true },
  { value: 'iad', label: 'Ashburn', description: '98 ms', group: 'America' },
];

let unmount: () => void = () => undefined;
afterEach(() => {
  unmount();
  vi.clearAllMocks();
});

const mount = (ui: React.ReactElement) => {
  const rendered = render(ui);
  ({ unmount } = rendered);
  return rendered;
};

const combobox = () => byRole('combobox') as HTMLInputElement;
const optionLabels = () =>
  allByRole('option')
    .map((option) => option.querySelector('.ms-menu__item-text')!.firstChild!)
    .map((node) => node.textContent);
/** The label of the row `aria-activedescendant` points at */
const activeLabel = () => {
  const id = combobox().getAttribute('aria-activedescendant');
  return (
    id &&
    document.getElementById(id)!.querySelector('span')!.firstChild!.textContent
  );
};

const isOpen = () => combobox().getAttribute('aria-expanded') === 'true';
const submitted = (name: string) =>
  new FormData(document.querySelector('form')!).getAll(name);
const selectedLabels = () =>
  allByRole('option')
    .filter((option) => option.getAttribute('aria-selected') === 'true')
    .map((option) => option.textContent);

describe('Combobox: one value', () => {
  it('an editable combobox with a listbox; the focus stays in the input', () => {
    mount(
      <Field fldLabel="Region" fldHint="Closest first" fldIsRequired>
        <Combobox cmbOptions={REGIONS} cmbDefaultValue="fra" />
      </Field>,
    );
    const input = combobox();
    expect(input.value).toBe('Frankfurt');
    expect(input.id).toBe(document.querySelector('label')!.htmlFor);
    expect(input.getAttribute('aria-describedby')).toBe(
      byText('Closest first').id,
    );
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(byRole('listbox')).toBeNull();

    click(input);
    expect(document.activeElement).toBe(input);
    expect(isOpen()).toBe(true);
    expect(input.getAttribute('aria-controls')).toBe(byRole('listbox')!.id);
    // the chosen one is checked, and where the arrow keys start
    expect(selectedLabels()).toEqual(['Frankfurt']);
    expect(activeLabel()).toBe('Frankfurt');
    expect(
      allByRole('group').map(
        (group) =>
          document.getElementById(group.getAttribute('aria-labelledby')!)!
            .textContent,
      ),
    ).toEqual(['Europe', 'America']);
  });

  it('the keyboard: arrows open, move past disabled options and wrap; Enter chooses', () => {
    const onValueChange = vi.fn();
    mount(<Combobox cmbOptions={REGIONS} cmbOnValueChange={onValueChange} />);
    const input = combobox();
    input.focus();

    press(input, 'ArrowDown');
    expect(activeLabel()).toBe('Warsaw');
    press(input, 'ArrowUp');
    expect(activeLabel()).toBe('Ashburn');
    press(input, 'ArrowUp');
    expect(activeLabel()).toBe('Malmö');
    press(input, 'Home');
    expect(activeLabel()).toBe('Warsaw');
    press(input, 'End');
    expect(activeLabel()).toBe('Ashburn');

    expect(press(input, 'Enter').defaultPrevented).toBe(true);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('iad');
    expect(isOpen()).toBe(false);
    expect(input.value).toBe('Ashburn');
    // closed, Enter submits the form
    expect(press(input, 'Enter').defaultPrevented).toBe(false);
  });

  it('Up opens on the last option, Alt+Up closes', () => {
    mount(<Combobox cmbOptions={REGIONS} />);
    press(combobox(), 'ArrowUp');
    expect(activeLabel()).toBe('Ashburn');
    press(combobox(), 'ArrowUp', { altKey: true });
    expect(isOpen()).toBe(false);
  });

  it('typing filters, announces the count, and takes the first match', () => {
    mount(<Combobox cmbOptions={REGIONS} cmbDefaultValue="fra" />);
    typeText(combobox(), 'MAL');
    expect(optionLabels()).toEqual(['Malmö']);
    expect(byRole('status')!.textContent).toBe('1 result');
    expect(activeLabel()).toBe('Malmö');

    typeText(combobox(), 'berlin');
    expect(optionLabels()).toEqual([]);
    expect(byRole('status')!.textContent).toBe('No results');
    expect(combobox().getAttribute('aria-activedescendant')).toBeNull();
    // nothing to choose: Enter neither chooses nor submits
    expect(press(combobox(), 'Enter').defaultPrevented).toBe(true);

    // the text wasn't a choice: the field shows what is chosen again
    press(combobox(), 'Escape');
    expect(isOpen()).toBe(false);
    expect(combobox().value).toBe('Frankfurt');
  });

  it('a click chooses, a disabled option does nothing', () => {
    mount(<Combobox cmbOptions={REGIONS} />);
    click(combobox());
    click(byText('Montréal'));
    expect(isOpen()).toBe(true);
    click(byText('Warsaw'));
    expect(isOpen()).toBe(false);
    expect(combobox().value).toBe('Warsaw');
  });

  it('Tab closes without choosing, and moves on', () => {
    const onValueChange = vi.fn();
    mount(<Combobox cmbOptions={REGIONS} cmbOnValueChange={onValueChange} />);
    press(combobox(), 'ArrowDown');
    expect(press(combobox(), 'Tab').defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('leaves Enter and Escape to an IME while it composes', () => {
    mount(<Combobox cmbOptions={REGIONS} />);
    click(combobox());
    press(combobox(), 'Enter', { isComposing: true });
    press(combobox(), 'Escape', { isComposing: true });
    expect(isOpen()).toBe(true);
  });

  it('clearable: the ×, a second Escape, or erasing the text', () => {
    const onValueChange = vi.fn();
    const { rerender } = mount(
      <Combobox
        cmbOptions={REGIONS}
        cmbValue="fra"
        cmbOnValueChange={onValueChange}
        cmbIsClearable
      />,
    );
    click(document.querySelector('[aria-label="Clear"]')!);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(document.activeElement).toBe(combobox());

    click(combobox());
    press(combobox(), 'Escape');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    press(combobox(), 'Escape');
    expect(onValueChange).toHaveBeenCalledTimes(2);

    typeText(combobox(), '');
    expect(onValueChange).toHaveBeenCalledTimes(3);

    // controlled: it shows what the app says
    press(combobox(), 'Escape');
    expect(combobox().value).toBe('Frankfurt');
    rerender(<Combobox cmbOptions={REGIONS} cmbValue={null} cmbIsClearable />);
    expect(combobox().value).toBe('');
    expect(document.querySelector('[aria-label="Clear"]')).toBeNull();
  });

  it('not clearable, Escape is left to what is around it', () => {
    mount(<Combobox cmbOptions={REGIONS} cmbDefaultValue="fra" />);
    expect(press(combobox(), 'Escape').defaultPrevented).toBe(false);
  });

  it('disabled and read-only fields do not open', () => {
    const { rerender } = mount(<Combobox cmbOptions={REGIONS} readOnly />);
    click(combobox());
    press(combobox(), 'ArrowDown');
    expect(isOpen()).toBe(false);

    rerender(<Combobox cmbOptions={REGIONS} disabled />);
    click(combobox());
    expect(isOpen()).toBe(false);

    rerender(
      <fieldset disabled>
        <Combobox cmbOptions={REGIONS} />
      </fieldset>,
    );
    click(document.querySelector('.ms-combobox__field')!);
    expect(isOpen()).toBe(false);
  });
});

describe('Combobox: several values', () => {
  const Several = (props: { onChange?: (values: string[]) => void }) => (
    <Combobox
      cmbIsMultiple
      cmbOptions={REGIONS}
      cmbDefaultValue={['waw', 'fra']}
      cmbOnValueChange={props.onChange}
      cmbPlaceholder="Regions"
    />
  );
  const tags = () =>
    [...document.querySelectorAll('.ms-tag')].map((tag) => tag.textContent);

  it('choosing adds a tag and keeps the list open, choosing again removes it', () => {
    const onChange = vi.fn();
    mount(<Several onChange={onChange} />);
    expect(tags()).toEqual(['Warsaw', 'Frankfurt']);
    expect(combobox().placeholder).toBe('');

    typeText(combobox(), 'mal');
    press(combobox(), 'Enter');
    expect(onChange).toHaveBeenLastCalledWith(['waw', 'fra', 'mma']);
    expect(isOpen()).toBe(true);
    // the search starts over, from the option just chosen
    expect(combobox().value).toBe('');
    expect(activeLabel()).toBe('Malmö');
    expect(byRole('listbox')!.getAttribute('aria-multiselectable')).toBe(
      'true',
    );
    expect(selectedLabels()).toEqual(['Warsaw', 'Frankfurt', 'Malmö']);

    press(combobox(), 'Enter');
    expect(tags()).toEqual(['Warsaw', 'Frankfurt']);
  });

  it('Backspace takes the last one when nothing is typed, not while held down', () => {
    mount(<Several />);
    typeText(combobox(), 'm');
    press(combobox(), 'Backspace');
    expect(tags()).toHaveLength(2);

    typeText(combobox(), '');
    press(combobox(), 'Backspace', { repeat: true });
    expect(tags()).toHaveLength(2);
    press(combobox(), 'Backspace');
    expect(tags()).toEqual(['Warsaw']);
  });

  it('the × of a tag, a Tab stop, removes it and hands the focus to the input', () => {
    mount(<Several />);
    const removeButton =
      document.querySelector<HTMLButtonElement>('.ms-tag button')!;
    expect(removeButton.tabIndex).toBe(0);

    removeButton.focus();
    click(removeButton);
    expect(tags()).toEqual(['Frankfurt']);
    expect(document.activeElement).toBe(combobox());
    expect(isOpen()).toBe(false);
  });
});

describe('Combobox: options from the app', () => {
  it('shows them as they come, and never takes a stale one for the first match', () => {
    const onInputChange = vi.fn();
    const onValueChange = vi.fn();
    const load = (
      options: ComboboxOption[],
      text: string,
      isLoading = false,
    ) => (
      <Combobox
        cmbOptions={options}
        cmbFilter={null}
        cmbInputValue={text}
        cmbOnInputChange={onInputChange}
        cmbOnValueChange={onValueChange}
        cmbIsLoading={isLoading}
      />
    );
    const { rerender } = mount(load([], ''));

    typeText(combobox(), 'bil');
    expect(onInputChange).toHaveBeenLastCalledWith('bil');
    rerender(load([], 'bil', true));
    expect(byText('Loading…', byRole('listbox')!.parentElement!)).toBeTruthy();

    // results of "bil" stay while those of "bill" load, Enter doesn't choose one
    rerender(load([{ value: 'api', label: 'API' }], 'bill', true));
    expect(optionLabels()).toEqual(['API']);
    press(combobox(), 'Enter');
    expect(onValueChange).not.toHaveBeenCalled();

    // they aren't filtered again
    rerender(load([{ value: 'pay', label: 'Payments' }], 'bill'));
    expect(activeLabel()).toBe('Payments');
    press(combobox(), 'Enter');
    expect(onValueChange).toHaveBeenLastCalledWith('pay');
    expect(onInputChange).toHaveBeenLastCalledWith('');

    // the chosen label outlives the options it came with
    rerender(load([], ''));
    expect(combobox().value).toBe('Payments');
  });

  it('a filter of its own', () => {
    mount(
      <Combobox
        cmbOptions={REGIONS}
        cmbFilter={(options, query) =>
          options.filter((option) => option.value.startsWith(query))
        }
      />,
    );
    typeText(combobox(), 'ia');
    expect(optionLabels()).toEqual(['Ashburn']);
  });
});

describe('Combobox: a value of its own', () => {
  it('the last row adds the typed text, unless it is an option already', () => {
    const onChange = vi.fn();
    mount(
      <Combobox
        cmbIsMultiple
        cmbAllowsCustomValue
        cmbOptions={REGIONS}
        cmbOnValueChange={onChange}
      />,
    );
    typeText(combobox(), 'malmo');
    expect(optionLabels()).toEqual(['Malmö']);

    typeText(combobox(), 'a');
    expect(at(optionLabels(), -1)).toBe('Add “a”');
    // it isn't one of the results
    expect(byRole('status')!.textContent).toBe('5 results');

    typeText(combobox(), ' Berlin ');
    expect(optionLabels()).toEqual(['Add “Berlin”']);
    press(combobox(), 'Enter');
    expect(onChange).toHaveBeenLastCalledWith(['Berlin']);
    expect(document.querySelector('.ms-tag')!.textContent).toBe('Berlin');
  });
});

describe('Combobox: a custom select', () => {
  const Select = (props: { required?: boolean }) => (
    <Combobox
      name="region"
      cmbIsSearchable={false}
      cmbOptions={REGIONS}
      cmbPlaceholder="Choose a region"
      {...props}
    />
  );

  it('a button: Space opens and chooses, letters jump', () => {
    mount(<Select />);
    expect(combobox().tagName).toBe('BUTTON');
    expect(combobox().textContent).toBe('Choose a region');

    expect(press(combobox(), ' ').defaultPrevented).toBe(true);
    expect(activeLabel()).toBe('Warsaw');
    press(combobox(), 'm');
    expect(activeLabel()).toBe('Malmö');
    press(combobox(), ' ');
    expect(isOpen()).toBe(false);
    expect(combobox().textContent).toBe('Malmö');

    // a letter opens it at the match
    press(combobox(), 'a');
    expect(isOpen()).toBe(true);
    click(combobox());
    expect(isOpen()).toBe(false);
  });

  it('the browser validates it when required', () => {
    mount(
      <form>
        <Select required />
      </form>,
    );
    const form = document.querySelector('form')!;
    expect(form.checkValidity()).toBe(false);
    press(combobox(), ' ');
    press(combobox(), 'Enter');
    expect(form.checkValidity()).toBe(true);
  });
});

describe('Combobox in a form', () => {
  it('submits its values and resets with the form', () => {
    mount(
      <form>
        <Combobox name="region" cmbOptions={REGIONS} cmbDefaultValue="fra" />
        <Combobox name="none" cmbOptions={REGIONS} />
        <Combobox
          name="mirrors"
          cmbIsMultiple
          cmbOptions={REGIONS}
          cmbDefaultValue={['waw', 'mma']}
        />
        <Combobox name="no-mirrors" cmbIsMultiple cmbOptions={REGIONS} />
        <Combobox name="off" cmbOptions={REGIONS} disabled />
      </form>,
    );
    expect(submitted('region')).toEqual(['fra']);
    expect(submitted('none')).toEqual(['']);
    expect(submitted('mirrors')).toEqual(['waw', 'mma']);
    expect(submitted('no-mirrors')).toEqual([]);
    expect(submitted('off')).toEqual([]);

    typeText(combobox(), 'ash');
    press(combobox(), 'Enter');
    expect(submitted('region')).toEqual(['iad']);

    React.act(() => document.querySelector('form')!.reset());
    expect(submitted('region')).toEqual(['fra']);
    expect(combobox().value).toBe('Frankfurt');
  });

  it('tags count as a value when required', () => {
    mount(
      <form>
        <Combobox cmbIsMultiple cmbOptions={REGIONS} required />
      </form>,
    );
    const form = document.querySelector('form')!;
    expect(form.checkValidity()).toBe(false);
    typeText(combobox(), 'mal');
    press(combobox(), 'Enter');
    expect(form.checkValidity()).toBe(true);
  });
});

it('Escape closes the list, not the dialog around it', () => {
  mount(
    <MainSetProvider>
      <Dialog dlgIsOpen aria-label="Move">
        <Combobox cmbOptions={REGIONS} />
      </Dialog>
    </MainSetProvider>,
  );
  click(combobox());
  press(combobox(), 'Escape');
  expect(isOpen()).toBe(false);
  expect(byRole('dialog')).not.toBeNull();
});
