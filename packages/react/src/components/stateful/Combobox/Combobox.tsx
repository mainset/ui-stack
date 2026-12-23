'use client';

import {
  COMBOBOX__CLASS_NAME_CONFIG,
  cnx,
  composeClassNames,
  controlRecipe,
  selectWrapperRecipe,
} from '@mainset/ui-core';
import React from 'react';

import { VisuallyHidden } from '../../../elements/VisuallyHidden/index.mjs';
import { mergeRefs } from '../../../elements/utils/index.mjs';
import { usePresence } from '../../../hooks/usePresence.mjs';
import { useListbox } from '../Listbox/index.mjs';
import { ComboboxChosen } from './ComboboxChosen.js';
import { ComboboxControl } from './ComboboxControl.js';
import { ComboboxFieldEnd } from './ComboboxFieldEnd.js';
import { ComboboxFormFields } from './ComboboxFormFields.js';
import { ComboboxPopup } from './ComboboxPopup.js';
import type {
  ComboboxControl as ComboboxControlElement,
  ComboboxFilter,
  ComboboxOption,
  ComboboxOwnProps,
  ComboboxProps,
} from './combobox.types.mjs';
import { useComboboxKeyboard } from './useComboboxKeyboard.mjs';
import { useComboboxSearch } from './useComboboxSearch.mjs';
import { useComboboxValue } from './useComboboxValue.mjs';

const { baseClass: COMBOBOX } = COMBOBOX__CLASS_NAME_CONFIG;

const getOptionValue = (option: ComboboxOption) => option.value;

/** What stands in for the rows when there are none, and what a screen reader hears as one types */
function getMessages({
  rowCount,
  resultCount,
  query,
  cmbIsLoading,
  cmbEmptyLabel = 'No results',
  cmbLoadingLabel = 'Loading…',
  cmbGetResultsLabel = (count) =>
    count === 1 ? '1 result' : `${count} results`,
}: Pick<
  ComboboxOwnProps,
  'cmbIsLoading' | 'cmbEmptyLabel' | 'cmbLoadingLabel' | 'cmbGetResultsLabel'
> & { rowCount: number; resultCount: number; query: string }) {
  if (rowCount === 0) {
    const message = cmbIsLoading ? cmbLoadingLabel : cmbEmptyLabel;
    return { message, announcement: message };
  }

  return {
    message: undefined,
    announcement: query && !cmbIsLoading ? cmbGetResultsLabel(resultCount) : '',
  };
}

/**
 * A field that picks from a list (WAI-ARIA editable combobox with a listbox popup): type to
 * filter, arrow keys to move, Enter to choose; the focus stays in the input. One value, or several
 * as tags; options given at once or loaded by the app as one types. It takes the place of an
 * `Input` in a `Field` and submits its `name`. `className` and `style` go on the whole field, the
 * other attributes and `ref` on the input. For a handful of plain options a native `Select` is
 * enough.
 *
 * @example
 * <Field fldLabel="Region">
 *   <Combobox name="region" cmbOptions={regions} cmbDefaultValue="eu-central-1" />
 * </Field>
 */
function Combobox({
  cmbOptions,
  cmbIsMultiple = false,
  cmbValue,
  cmbDefaultValue,
  cmbOnValueChange,
  cmbInputValue,
  cmbOnInputChange,
  cmbFilter,
  cmbIsLoading = false,
  cmbAllowsCustomValue,
  cmbIsSearchable = true,
  cmbIsClearable = false,
  cmbPlaceholder,
  cmbEmptyLabel,
  cmbLoadingLabel,
  cmbClearLabel,
  cmbRemoveLabel,
  cmbGetCustomLabel,
  cmbGetResultsLabel,
  ctlSize,

  id,
  name,
  form,
  disabled = false,
  readOnly = false,
  className,
  style,
  onKeyDown,
  onBlur,
  ref,
  ...props
}: ComboboxProps) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const isEditable = !disabled && !readOnly;

  const fieldRef = React.useRef<HTMLDivElement | null>(null);
  const controlRef = React.useRef<ComboboxControlElement | null>(null);
  const popupRef = React.useRef<HTMLDivElement | null>(null);
  const setControlRef = React.useMemo(() => mergeRefs(controlRef, ref), [ref]);

  const [isOpen, setIsOpen] = React.useState(false);
  const { isMounted, state } = usePresence(isOpen, popupRef);
  // Typing, even when the text is erased again: the field doesn't show the chosen label then
  const [isSearching, setIsSearching] = React.useState(false);

  const { values, setValues, chosenOptions, knownOptions } = useComboboxValue({
    cmbOptions,
    cmbIsMultiple,
    cmbValue,
    cmbDefaultValue,
    cmbOnValueChange,
    form,
    controlRef,
  });
  const hasValue = values.length > 0;
  const chosenOption = cmbIsMultiple ? undefined : chosenOptions[0];

  const { query, setQuery, foundOptions, shownOptions, customText } =
    useComboboxSearch({
      cmbOptions,
      cmbInputValue,
      cmbOnInputChange,
      cmbFilter,
      cmbAllowsCustomValue,
      cmbGetCustomLabel,
      values,
      knownOptions,
    });

  const listbox = useListbox({
    options: shownOptions,
    getKey: getOptionValue,
    defaultKey: query ? undefined : chosenOption?.value,
    // NOTE: results of the previous text stay listed while the next ones load; Enter mustn't
    // choose one of them unless the person moved to it
    isDefaultFirst: !(cmbIsLoading && query),
  });

  const { message, announcement } = getMessages({
    rowCount: shownOptions.length,
    resultCount: foundOptions.length,
    query,
    cmbIsLoading,
    cmbEmptyLabel,
    cmbLoadingLabel,
    cmbGetResultsLabel,
  });

  const open = () => {
    listbox.setActiveKey(null);
    setIsOpen(true);
  };

  // The search ends with the list: the field shows what is chosen again
  const close = () => {
    setIsOpen(false);
    setIsSearching(false);
    setQuery('');
  };

  const choose = ({ value }: ComboboxOption) => {
    // NOTE: under its own text, not "Add …"
    if (value === customText) knownOptions.set(value, { value, label: value });

    if (!cmbIsMultiple) {
      setValues([value]);
      close();
      return;
    }

    setValues(
      values.includes(value)
        ? values.filter((other) => other !== value)
        : [...values, value],
    );
    listbox.setActiveKey(value);
    setQuery('');
  };

  const handleKeyDown = useComboboxKeyboard({
    isOpen,
    isEditable,
    isSearchable: cmbIsSearchable,
    isMultiple: cmbIsMultiple,
    isClearable: cmbIsClearable,
    query,
    values,
    setValues,
    listbox,
    open,
    close,
    choose,
    onKeyDown,
  });

  const handleTextChange = (text: string) => {
    setIsSearching(true);
    setQuery(text);
    open();
    // An emptied field holds nothing
    if (!text && cmbIsClearable && chosenOption) setValues([]);
  };

  const handleFieldClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const control = controlRef.current;
    const pressedButton = (event.target as Element).closest('button');
    // NOTE: read from the element, a disabled `<fieldset>` around it counts too
    if (!control || readOnly || control.matches(':disabled')) return;
    // NOTE: the × of a tag or of the field does its own thing
    if (pressedButton && pressedButton !== control) return;

    if (!isOpen) {
      control.focus();
      // What is typed next replaces the chosen label
      if (control instanceof HTMLInputElement) control.select();
      open();
    } else if (!cmbIsSearchable || event.target !== control) close();
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (
      event.currentTarget.contains(event.relatedTarget) ||
      // NOTE: the window lost the focus (another tab, devtools), the field didn't
      document.activeElement === event.target
    )
      return;

    onBlur?.(event as unknown as React.FocusEvent<HTMLInputElement>);
    close();
  };

  const removeValue = (value: string, removeButton: HTMLButtonElement) => {
    setValues(values.filter((other) => other !== value));
    // NOTE: only the focus that would go with the tag; a tap brings up no keyboard
    if (document.activeElement === removeButton) controlRef.current?.focus();
  };

  return (
    <div
      className={cnx(
        className,
        selectWrapperRecipe(),
        composeClassNames([COMBOBOX__CLASS_NAME_CONFIG], {
          cmbIsMultiple,
          cmbIsDisabled: disabled,
        }),
      )}
      style={style}
      onBlur={handleBlur}
    >
      <div
        ref={fieldRef}
        className={cnx(`${COMBOBOX}__field`, controlRecipe({ ctlSize }))}
        // NOTE: a press beside the input leaves the focus in it, or the list would close and
        // open again
        onMouseDown={(event) => {
          if (event.target !== controlRef.current) event.preventDefault();
        }}
        onClick={handleFieldClick}
      >
        <div className={`${COMBOBOX}__values`}>
          <ComboboxChosen
            isMultiple={cmbIsMultiple}
            isSearching={isSearching}
            isEditable={isEditable}
            options={chosenOptions}
            ctlSize={ctlSize}
            removeLabel={cmbRemoveLabel}
            onRemove={removeValue}
          />
          <ComboboxControl
            {...props}
            id={controlId}
            form={form}
            disabled={disabled}
            readOnly={readOnly}
            isSearchable={cmbIsSearchable}
            isMultiple={cmbIsMultiple}
            isSearching={isSearching}
            isOpen={isOpen}
            hasValue={hasValue}
            query={query}
            chosenLabel={chosenOption?.label}
            placeholder={cmbPlaceholder}
            listboxId={listbox.id}
            activeId={listbox.active?.id}
            onTextChange={handleTextChange}
            onKeyDown={handleKeyDown}
            controlRef={controlRef}
            ref={setControlRef}
          />
          <ComboboxFormFields
            name={name}
            form={form}
            disabled={disabled}
            isMultiple={cmbIsMultiple}
            values={values}
          />
          <span className={`${COMBOBOX}__box`} />
        </div>
        <ComboboxFieldEnd
          isLoading={cmbIsLoading}
          isClearable={cmbIsClearable && hasValue && isEditable}
          clearLabel={cmbClearLabel}
          onClear={() => {
            setValues([]);
            controlRef.current?.focus();
          }}
        />
      </div>
      {isMounted && (
        <ComboboxPopup
          state={state}
          popupRef={popupRef}
          fieldRef={fieldRef}
          message={message}
          id={listbox.id}
          aria-labelledby={controlId}
          aria-multiselectable={cmbIsMultiple}
          groups={listbox.groups}
          active={listbox.active}
          selectedKeys={new Set(values)}
          onActiveChange={listbox.setActiveKey}
          onSelect={choose}
        />
      )}
      <VisuallyHidden role="status">
        {isOpen ? announcement : ''}
      </VisuallyHidden>
    </div>
  );
}

export { Combobox };
export type { ComboboxFilter, ComboboxOption, ComboboxProps };
