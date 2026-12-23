// Compiles and renders the form examples of docs/components.md, so the docs can't drift from the API
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { NumberInput } from '../components/stateful/NumberInput/index.mjs';
import { OneTimeCodeInput } from '../components/stateful/OneTimeCodeInput/index.mjs';
import { Button } from '../components/stateless/Button/index.mjs';
import { Field } from '../components/stateless/Field/index.mjs';
import { InputGroup } from '../components/stateless/InputGroup/index.mjs';
import { Input } from '../elements/Input/index.mjs';

const EyeIcon = () => <svg aria-hidden="true" />;
const EyeOffIcon = EyeIcon;

function DomainAndLimit() {
  const [, setResult] = React.useState<string | null>(null);

  return (
    <>
      <Field fldLabel="Domain">
        <InputGroup ingStart="https://" ingOnClear={() => setResult(null)}>
          <Input name="domain" placeholder="example.com" />
        </InputGroup>
      </Field>
      <Field fldLabel="Spending limit">
        <InputGroup ingEnd="EUR">
          <Input name="limit" inputMode="decimal" />
        </InputGroup>
      </Field>
    </>
  );
}

function PasswordField() {
  const [isShown, setIsShown] = React.useState(false);

  return (
    <Field fldLabel="Password">
      <InputGroup
        ingEnd={
          <Button
            btnIsIcon
            btnSize="xs"
            aria-label="Show the password"
            aria-pressed={isShown}
            onClick={() => setIsShown(!isShown)}
          >
            {isShown ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        }
      >
        <Input
          type={isShown ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
        />
      </InputGroup>
    </Field>
  );
}

it('input group', () => {
  const html = renderToStaticMarkup(
    <>
      <DomainAndLimit />
      <PasswordField />
    </>,
  );

  expect(html).toContain('ms-input-group__start');
  expect(html).toContain('type="password"');
});

function ReplicasAndLimit() {
  const [limit, setLimit] = React.useState<number | null>(1250);

  return (
    <>
      <Field fldLabel="Replicas" fldHint="From 1 to 10">
        <NumberInput
          name="replicas"
          nmbDefaultValue={2}
          nmbMin={1}
          nmbMax={10}
        />
      </Field>
      <Field fldLabel="Spending limit">
        <NumberInput
          name="limit"
          nmbLocale="de"
          nmbValue={limit}
          nmbOnValueChange={setLimit}
          nmbMin={0}
          nmbStep={50}
          nmbFormatOptions={{ style: 'currency', currency: 'EUR' }}
        />
      </Field>
    </>
  );
}

it('number input', () => {
  const html = renderToStaticMarkup(<ReplicasAndLimit />);

  expect(html).toContain('value="1.250,00\u00a0€"');
  expect(html).toContain('<input type="hidden" name="limit" value="1250"/>');
});

it('one-time code', () => {
  const error = undefined;
  const verify = (code: string) => code;

  expect(
    renderToStaticMarkup(
      <Field fldLabel="Code from your authenticator app" fldError={error}>
        <OneTimeCodeInput name="code" otcOnComplete={verify} />
      </Field>,
    ),
  ).toContain('name="code"');
});
