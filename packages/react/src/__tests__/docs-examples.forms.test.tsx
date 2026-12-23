// Compiles and renders the form examples of docs/components.md, so the docs can't drift from the API
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { Calendar } from '../components/stateful/Calendar/index.mjs';
import { DatePicker } from '../components/stateful/DatePicker/index.mjs';
import { FileUpload } from '../components/stateful/FileUpload/index.mjs';
import { NumberInput } from '../components/stateful/NumberInput/index.mjs';
import { OneTimeCodeInput } from '../components/stateful/OneTimeCodeInput/index.mjs';
import type { DateRange } from '../components/stateful/utils/calendar-date.mjs';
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

function ContractUpload() {
  const [error, setError] = React.useState<string>();

  return (
    <Field fldLabel="Signed contract" fldError={error}>
      <FileUpload
        name="contract"
        accept=".pdf"
        fluHint="PDF, up to 5 MB"
        fluMaxSize={5_000_000}
        fluOnFilesReject={([rejection]) =>
          setError(`${rejection?.file.name} doesn't fit`)
        }
      />
    </Field>
  );
}

interface ImportedFile {
  id: string;
  name: string;
  size: number;
  progress?: number;
  error?: string;
}

function ImportFiles({
  files,
  upload,
  remove,
}: {
  files: ImportedFile[];
  upload: (files: File[]) => void;
  remove: (id: string) => void;
}) {
  return (
    <>
      <FileUpload multiple fluHint="SQL or CSV" fluOnFilesAdd={upload} />
      <FileUpload.List aria-label="Files to import">
        {files.map((file) => (
          <FileUpload.Item
            key={file.id}
            fluName={file.name}
            fluSize={file.size}
            fluProgress={file.progress}
            fluError={file.error}
            fluOnRemove={() => remove(file.id)}
          />
        ))}
      </FileUpload.List>
    </>
  );
}

it('file upload', () => {
  const html = renderToStaticMarkup(
    <>
      <ContractUpload />
      <ImportFiles
        files={[{ id: '1', name: 'users.csv', size: 1200, progress: 40 }]}
        upload={() => undefined}
        remove={() => undefined}
      />
    </>,
  );

  expect(html).toContain('Choose a file or drop it here');
  expect(html).toContain('Choose files or drop them here');
  expect(html).toContain('users.csv');
});

const isWeekend = (date: string) => date.endsWith('-26');

function Days() {
  const [, setDay] = React.useState<string | null>(null);
  const [range, setRange] = React.useState<DateRange | null>(null);

  return (
    <>
      <Field fldLabel="Due date">
        <DatePicker name="due" dtpLocale="de" dtpMin="2026-12-23" />
      </Field>
      <Field fldLabel="Billing period">
        <DatePicker
          dtpMode="range"
          name="from"
          dtpEndName="to"
          dtpDefaultValue={{ start: '2026-11-24', end: '2026-12-23' }}
          dtpPresets={[
            {
              label: 'Last 30 days',
              value: { start: '2026-11-24', end: '2026-12-23' },
            },
          ]}
        />
      </Field>
      <Calendar
        aria-label="Maintenance day"
        calLocale="en"
        calMin="2026-12-23"
        calIsDateDisabled={isWeekend}
        calOnValueChange={setDay}
      />
      <Calendar
        aria-label="Period"
        calMode="range"
        calValue={range}
        calOnValueChange={setRange}
      />
    </>
  );
}

it('date picker and calendar', () => {
  const html = renderToStaticMarkup(<Days />);

  expect(html).toContain('placeholder="DD.MM.YYYY"');
  expect(html).toContain('name="from" value="2026-11-24"');
  expect(html).toContain('name="to" value="2026-12-23"');
  expect(html).toContain('aria-label="Maintenance day"');
});
