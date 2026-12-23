'use client';

import type { ControlStyleProps } from '@mainset/ui-core';
import {
  CONTROL__CLASS_NAME_CONFIG,
  ONE_TIME_CODE__CLASS_NAME_CONFIG,
  cnx,
  composeClassNames,
} from '@mainset/ui-core';
import React from 'react';

import { mergeRefs } from '../../../elements/utils/index.mjs';
import { useControllableValue } from '../utils/use-controllable-value.mjs';
import { useFormReset } from '../utils/use-form-reset.mjs';

const { baseClass: ONE_TIME_CODE } = ONE_TIME_CODE__CLASS_NAME_CONFIG;

type OneTimeCodeCharacters = 'digits' | 'alphanumeric';

// Everything a code doesn't have: the dashes and spaces it's often written with, too
const REJECTED_CHARACTERS_RE: Record<OneTimeCodeCharacters, RegExp> = {
  digits: /\D/g,
  alphanumeric: /[^a-z\d]/gi,
};

type OneTimeCodeInputProps = Omit<
  React.ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'maxLength' | 'size'
> &
  ControlStyleProps & {
    /** How many characters the code has @default 6 */
    otcLength?: number | undefined;
    /** What it's made of: it cleans pasted text and picks the phone's keyboard @default 'digits' */
    otcCharacters?: OneTimeCodeCharacters | undefined;
    /** A wider gap in the middle, for a code read in two halves */
    otcIsSplit?: boolean | undefined;
    /** Controlled: the characters typed so far; pair it with {otcOnValueChange} */
    otcValue?: string | undefined;
    /** @default '' */
    otcDefaultValue?: string | undefined;
    otcOnValueChange?: ((value: string) => void) | undefined;
    /** The last character is there (typed, pasted, or filled in from a message): submit it */
    otcOnComplete?: ((code: string) => void) | undefined;
  };

interface CellRange {
  start: number;
  end: number;
}

/**
 * The cells a caret stands for: the empty one it's in, or the filled one after it, selected, so
 * typing replaces its character. {previous} tells a step back (Backspace, the start arrow), which
 * leads to the cell before.
 */
function toCellRange(
  caret: number,
  valueLength: number,
  length: number,
  previous: CellRange,
): CellRange {
  if (caret === valueLength && caret < length)
    return { start: caret, end: caret };
  if (caret === length) return { start: length - 1, end: length };

  const isStepBack =
    caret > 0 && previous.start !== previous.end && caret < previous.end;
  const start = isStepBack ? caret - 1 : caret;
  return { start, end: start + 1 };
}

/**
 * A code from a message or an authenticator app. It's one real input
 * (`autocomplete="one-time-code"`), drawn as a cell per character: pasting "123-456", filling it
 * in from an SMS, password managers and screen readers all work. `name` submits it; it's invalid
 * to the browser until it's whole.
 *
 * @example
 * <Field fldLabel="Code from your authenticator app" fldError={error}>
 *   <OneTimeCodeInput name="code" otcOnComplete={verify} />
 * </Field>
 */
function OneTimeCodeInput({
  otcLength = 6,
  otcCharacters = 'digits',
  otcIsSplit,
  otcValue,
  otcDefaultValue = '',
  otcOnValueChange,
  otcOnComplete,

  ctlSize = 'lg',
  className,
  style,
  onBeforeInput,
  onSelect,
  onFocus,
  onClick,
  ref,
  ...props
}: OneTimeCodeInputProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const setInputRef = React.useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const [value, setValue] = useControllableValue(
    otcValue,
    otcDefaultValue,
    otcOnValueChange,
  );
  const [initialValue] = React.useState(value);
  const [activeCells, setActiveCells] = React.useState<CellRange>({
    start: 0,
    end: 0,
  });

  useFormReset(inputRef, () => setValue(initialValue));

  const selectCells = (input: HTMLInputElement, { start, end }: CellRange) => {
    if (input.selectionStart !== start || input.selectionEnd !== end)
      input.setSelectionRange(start, end);
    setActiveCells({ start, end });
  };

  const selectCell = (input: HTMLInputElement, index: number) => {
    const start = Math.min(index, input.value.length, otcLength - 1);
    selectCells(input, { start, end: Math.min(start + 1, input.value.length) });
  };

  // The caret, after the browser moved it, on the cells it stands for
  const followCaret = (input: HTMLInputElement) => {
    const { selectionStart: start, selectionEnd: end } = input;
    if (start === null || end === null) return;

    selectCells(
      input,
      start === end
        ? toCellRange(start, input.value.length, otcLength, activeCells)
        : { start, end },
    );
  };

  // NOTE: cleaning what was pasted moves the caret too, and no event tells
  const followCaretOfNewValue = React.useEffectEvent(() => {
    const input = inputRef.current;
    if (input && input === document.activeElement) followCaret(input);
  });
  React.useLayoutEffect(() => followCaretOfNewValue(), [value]);

  const clean = (text: string) =>
    text.normalize('NFKC').replace(REJECTED_CHARACTERS_RE[otcCharacters], '');

  return (
    <div
      // NOTE: a code reads left to right in every language
      dir="ltr"
      className={cnx(
        className,
        composeClassNames(
          [CONTROL__CLASS_NAME_CONFIG, ONE_TIME_CODE__CLASS_NAME_CONFIG],
          { ctlSize },
        ),
      )}
      style={style}
    >
      <input
        autoComplete="one-time-code"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        inputMode={otcCharacters === 'digits' ? 'numeric' : 'text'}
        pattern={`.{${otcLength}}`}
        {...props}
        ref={setInputRef}
        type="text"
        className={`${ONE_TIME_CODE}__input`}
        value={value}
        onChange={(event) => {
          // NOTE: no `maxLength`: it would cut "123-456" before the dash is gone
          const code = clean(event.target.value).slice(0, otcLength);

          setValue(code);
          if (code.length === otcLength && code !== value)
            otcOnComplete?.(code);
        }}
        onBeforeInput={(event) => {
          onBeforeInput?.(event);
          // NOTE: a character the code can't have would erase the one it replaces
          if (event.data && !clean(event.data)) event.preventDefault();
        }}
        onSelect={(event) => {
          onSelect?.(event);
          followCaret(event.currentTarget);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          selectCell(event.currentTarget, otcLength);
        }}
        onClick={(event) => {
          onClick?.(event);
          const input = event.currentTarget;
          const cells = [
            ...(input.parentElement?.querySelectorAll(
              `.${ONE_TIME_CODE}__cell`,
            ) ?? []),
          ];
          const clickedIndex = cells.findIndex(
            (cell) => event.clientX <= cell.getBoundingClientRect().right,
          );
          selectCell(input, clickedIndex === -1 ? otcLength : clickedIndex);
        }}
      />
      {Array.from({ length: otcLength }, (_, index) => {
        const isActive =
          index >= activeCells.start &&
          index < Math.max(activeCells.end, activeCells.start + 1);

        return (
          <span
            key={index}
            aria-hidden="true"
            data-active={isActive ? '' : undefined}
            className={cnx(
              `${ONE_TIME_CODE}__cell`,
              otcIsSplit &&
                index === Math.ceil(otcLength / 2) &&
                `${ONE_TIME_CODE}__cell--split`,
            )}
          >
            {value[index] ?? <span className={`${ONE_TIME_CODE}__caret`} />}
          </span>
        );
      })}
    </div>
  );
}

export { OneTimeCodeInput };
export type { OneTimeCodeCharacters, OneTimeCodeInputProps };
