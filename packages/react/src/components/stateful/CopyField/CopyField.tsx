'use client';

import { FIELD__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { Flex } from '../../../elements/Flex/index.mjs';
import { Input } from '../../../elements/Input/index.mjs';
import { Label } from '../../../elements/Label/index.mjs';
import { HStack } from '../../../elements/Stack/index.mjs';
import type { CopyButtonProps } from '../CopyButton/index.mjs';
import { CopyButton } from '../CopyButton/index.mjs';

const { baseClass: FIELD } = FIELD__CLASS_NAME_CONFIG;

type CopyFieldProps = Omit<React.ComponentPropsWithRef<'div'>, 'children'> &
  Pick<CopyButtonProps, 'cpyCopiedLabel' | 'cpyFailedLabel' | 'cpyOnCopy'> & {
    /** The label, e.g. "App id" */
    cpfLabel: React.ReactNode;
    /** The value to read and copy */
    cpfValue: string;
    /** Help text under the field */
    cpfHint?: React.ReactNode;
    /** The copy button's accessible name @default 'Copy' */
    cpyLabel?: string | undefined;
  };

/**
 * A value to paste elsewhere (an id, a URL, a command): a read-only input with a copy button
 * beside it, labelled like a `Field`. The hint describes the input.
 *
 * @example <CopyField cpfLabel="App id" cpfValue={app.id} cpyLabel="Copy the app id" />
 */
function CopyField({
  cpfLabel,
  cpfValue,
  cpfHint,
  cpyLabel = 'Copy',
  cpyCopiedLabel,
  cpyFailedLabel,
  cpyOnCopy,
  className,
  ...props
}: CopyFieldProps) {
  const inputId = React.useId();
  const hintId = cpfHint ? `${inputId}-hint` : undefined;

  return (
    <div className={cnx(className, FIELD)} {...props}>
      <Label htmlFor={inputId}>{cpfLabel}</Label>
      <HStack layGapSize="sm">
        {/* NOTE: the input takes the row; min-inline-size lets a long value scroll inside it */}
        <Flex.Item flxGrow={1} style={{ minInlineSize: 0 }}>
          <Input
            id={inputId}
            value={cpfValue}
            readOnly
            spellCheck={false}
            aria-describedby={hintId}
            // NOTE: a click selects the whole value, for copying by hand
            onFocus={(event) => event.currentTarget.select()}
          />
        </Flex.Item>
        <CopyButton
          cpyText={cpfValue}
          cpyLabel={cpyLabel}
          cpyCopiedLabel={cpyCopiedLabel}
          cpyFailedLabel={cpyFailedLabel}
          cpyOnCopy={cpyOnCopy}
          btnIsIcon
        />
      </HStack>
      {cpfHint && (
        <p className={`${FIELD}__hint`} id={hintId}>
          {cpfHint}
        </p>
      )}
    </div>
  );
}

export { CopyField };
export type { CopyFieldProps };
