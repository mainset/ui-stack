'use client';

import { NUMBER_INPUT__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import type { InputProps } from '../../../elements/Input/index.mjs';
import { Input } from '../../../elements/Input/index.mjs';
import { mergeRefs } from '../../../elements/utils/index.mjs';
import { Button } from '../../stateless/Button/index.mjs';
import { InputGroup } from '../../stateless/InputGroup/index.mjs';
import { useControllableValue } from '../utils/use-controllable-value.mjs';
import { useFormReset } from '../utils/use-form-reset.mjs';
import {
  countDecimals,
  createNumberFormat,
  roundTo,
} from './number-format.mjs';

const { baseClass: NUMBER_INPUT } = NUMBER_INPUT__CLASS_NAME_CONFIG;

// A held button starts counting after the delay, then this often
const HOLD__DELAY_MS = 400;
const HOLD__INTERVAL_MS = 60;
// Page Up / Page Down
const LARGE_STEP__FACTOR = 10;

type NumberInputProps = Omit<
  InputProps,
  | 'type'
  | 'role'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'min'
  | 'max'
  | 'step'
  | 'children'
> & {
  /** Controlled: the number, or `null` for an empty field; pair it with {nmbOnValueChange} */
  nmbValue?: number | null | undefined;
  /** @default null */
  nmbDefaultValue?: number | null | undefined;
  /** The number changed: on leaving the field or Enter after typing, and on every step */
  nmbOnValueChange?: ((value: number | null) => void) | undefined;
  /** From 0 up, phones show a numeric keyboard (it has no minus on iOS) */
  nmbMin?: number | undefined;
  nmbMax?: number | undefined;
  /** What a button or an arrow key adds. Its decimals are the ones shown @default 1 */
  nmbStep?: number | undefined;
  /**
   * The locale the number is written and read in. Give the page's language: the default is the
   * runtime's, which may differ between the server and the browser
   */
  nmbLocale?: string | undefined;
  /** How it's written, e.g. `{ style: 'currency', currency: 'EUR' }` */
  nmbFormatOptions?: Intl.NumberFormatOptions | undefined;
  /** @default 'Decrease' */
  nmbDecrementLabel?: string | undefined;
  /** @default 'Increase' */
  nmbIncrementLabel?: string | undefined;
};

type StepButtonProps = Pick<
  React.ComponentPropsWithRef<'button'>,
  'aria-label' | 'aria-controls' | 'disabled'
> & {
  iconPath: string;
  onStep: () => void;
  onMousePress: () => void;
};

/** Steps once per click, and goes on while it's held */
function StepButton({
  iconPath,
  onStep,
  onMousePress,
  disabled,
  ...props
}: StepButtonProps) {
  const [isHeld, setIsHeld] = React.useState(false);
  const hasRepeatedRef = React.useRef(false);
  const release = () => setIsHeld(false);

  // NOTE: at the limit it's disabled, and reports no release any more
  if (disabled && isHeld) setIsHeld(false);

  const repeat = React.useEffectEvent(() => {
    hasRepeatedRef.current = true;
    onStep();
  });

  React.useEffect(() => {
    if (!isHeld) return undefined;

    let intervalId: ReturnType<typeof setInterval> | undefined;
    const timeoutId = setTimeout(() => {
      repeat();
      intervalId = setInterval(repeat, HOLD__INTERVAL_MS);
    }, HOLD__DELAY_MS);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
    };
  }, [isHeld]);

  return (
    <Button
      {...props}
      className={`${NUMBER_INPUT}__step`}
      btnIsIcon
      btnSize="xs"
      disabled={disabled}
      // NOTE: out of the Tab order (WAI-ARIA): the arrow keys do the same
      tabIndex={-1}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        hasRepeatedRef.current = false;
        setIsHeld(true);
        if (event.pointerType === 'mouse') onMousePress();
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      // NOTE: the press doesn't take the focus from the input
      onMouseDown={(event) => event.preventDefault()}
      // NOTE: a long press on Android would open the menu, and end the hold
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => {
        // the click that ends a hold isn't one more step
        if (!hasRepeatedRef.current) onStep();
        hasRepeatedRef.current = false;
      }}
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path d={iconPath} />
      </svg>
    </Button>
  );
}

const toLimitAttribute = (limit: number) =>
  Number.isFinite(limit) ? limit : undefined;

// The keyboard of a phone. NOTE: the numeric ones of iOS have no minus
function getInputMode(min: number, hasDecimals: boolean) {
  if (min < 0) return undefined;
  return hasDecimals ? 'decimal' : 'numeric';
}

/**
 * A number field (WAI-ARIA spinbutton): typed as free text in the notation of `nmbLocale`
 * ("1 250,5"), put in order when the field is left. Up / Down and the − / + buttons step,
 * Page Up / Page Down ten times as far, Home / End go to `nmbMin` / `nmbMax`. The wheel never
 * changes it. `name` submits the plain number ("1250.5").
 *
 * @example
 * <Field fldLabel="Replicas">
 *   <NumberInput name="replicas" nmbDefaultValue={2} nmbMin={1} nmbMax={10} />
 * </Field>
 */
function NumberInput({
  nmbValue,
  nmbDefaultValue = null,
  nmbOnValueChange,
  nmbMin = -Infinity,
  nmbMax = Infinity,
  nmbStep = 1,
  nmbLocale,
  nmbFormatOptions = {},
  nmbDecrementLabel = 'Decrease',
  nmbIncrementLabel = 'Increase',

  ctlSize,
  id,
  name,
  form,
  disabled,
  readOnly,
  className,
  style,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: NumberInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const setInputRef = React.useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const [value, setValue] = useControllableValue(
    nmbValue,
    nmbDefaultValue,
    nmbOnValueChange,
  );
  const [initialValue] = React.useState(value);
  // What is being typed; `null` while the field shows its number
  const [draft, setDraft] = React.useState<string | null>(null);

  const numberFormat = createNumberFormat(nmbLocale, nmbFormatOptions, nmbStep);
  const text = value === null ? '' : numberFormat.format(value);
  const isEditable = !disabled && !readOnly;

  const clamp = (number: number) => Math.min(Math.max(number, nmbMin), nmbMax);

  // The number in the field right now, typed or not
  const readValue = () => {
    if (draft === null) return value;
    const typed = numberFormat.parse(draft);
    if (typed === null) return null;
    return Number.isNaN(typed) ? value : clamp(typed);
  };

  const show = (nextValue: number | null) => {
    setDraft(null);
    setValue(nextValue);
  };

  const stepBy = (count: number) => {
    const current = readValue() ?? 0;
    const digits = Math.max(countDecimals(current), countDecimals(nmbStep));
    show(clamp(roundTo(current + count * nmbStep, digits)));
  };

  useFormReset(inputRef, () => show(initialValue));

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (
      event.defaultPrevented ||
      !isEditable ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return;

    switch (event.key) {
      case 'ArrowUp':
        stepBy(1);
        break;
      case 'ArrowDown':
        stepBy(-1);
        break;
      case 'PageUp':
        stepBy(LARGE_STEP__FACTOR);
        break;
      case 'PageDown':
        stepBy(-LARGE_STEP__FACTOR);
        break;
      case 'Home':
        if (!Number.isFinite(nmbMin)) return;
        show(nmbMin);
        break;
      case 'End':
        if (!Number.isFinite(nmbMax)) return;
        show(nmbMax);
        break;
      case 'Enter':
        // NOTE: not prevented: Enter still submits the form, with this number
        show(readValue());
        return;
      default:
        return;
    }

    event.preventDefault();
  };

  const stepButtonProps = {
    'aria-controls': inputId,
    // NOTE: not on touch, where the focus opens the keyboard
    onMousePress: () => inputRef.current?.focus(),
  };

  return (
    <>
      <InputGroup
        ctlSize={ctlSize}
        className={cnx(className, NUMBER_INPUT)}
        style={style}
        ingEnd={
          !readOnly && (
            <>
              <StepButton
                {...stepButtonProps}
                aria-label={nmbDecrementLabel}
                disabled={disabled || value === nmbMin}
                iconPath="M3.5 8h9"
                onStep={() => stepBy(-1)}
              />
              <StepButton
                {...stepButtonProps}
                aria-label={nmbIncrementLabel}
                disabled={disabled || value === nmbMax}
                iconPath="M3.5 8h9M8 3.5v9"
                onStep={() => stepBy(1)}
              />
            </>
          )
        }
      >
        <Input
          inputMode={getInputMode(nmbMin, numberFormat.hasDecimals)}
          autoComplete="off"
          {...props}
          ref={setInputRef}
          id={inputId}
          form={form}
          disabled={disabled}
          readOnly={readOnly}
          role="spinbutton"
          aria-valuenow={value ?? undefined}
          aria-valuetext={text || undefined}
          aria-valuemin={toLimitAttribute(nmbMin)}
          aria-valuemax={toLimitAttribute(nmbMax)}
          value={draft ?? text}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            onBlur?.(event);
            show(readValue());
          }}
        />
      </InputGroup>
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          disabled={disabled}
          value={value ?? ''}
        />
      )}
    </>
  );
}

export { NumberInput };
export type { NumberInputProps };
