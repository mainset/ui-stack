// Compiles and renders the form examples of docs/components.md, so the docs can't drift from the API
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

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
