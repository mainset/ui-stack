// Compiles and renders the examples of docs/blocks.md (see `docs-examples.test.tsx`)
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import {
  PageHeader,
  Pricing,
  SettingsSection,
  SignIn,
} from '../blocks/index.mjs';
import { Button } from '../components/stateless/Button/index.mjs';
import { Field } from '../components/stateless/Field/index.mjs';
import { Badge } from '../elements/Badge/index.mjs';
import { CardBasic } from '../elements/CardBasic/index.mjs';
import { Input } from '../elements/Input/index.mjs';
import { Link } from '../elements/Link/index.mjs';

// The examples' names
const Logo = () => <svg />;
const save = () => undefined;
const signIn = () => undefined;

it('the block examples compile and render', () => {
  const markup = renderToStaticMarkup(
    <>
      <PageHeader
        blPghTitle="Deploys"
        blPghBadge={<Badge bdgSize="sm">Paused</Badge>}
        blPghActions={
          <>
            <Button>Deploy settings</Button>
            <Button srfVariant="solid">Deploy</Button>
          </>
        }
      >
        Every release of this project, newest first.
      </PageHeader>
      <SettingsSection
        blStsAs="form"
        onSubmit={save}
        blStsTitle="Project"
        blStsLead="Shown to everyone in the workspace."
        blStsNote="Last saved on 3 December."
        blStsActions={
          <Button type="submit" srfVariant="solid">
            Save changes
          </Button>
        }
      >
        <Field fldLabel="Name">
          <Input name="name" />
        </Field>
      </SettingsSection>
      <SettingsSection
        blStsTitle="Delete project"
        blStsLead="Its deploys and databases go with it. This can’t be undone."
        blStsActions={<Button srfTheme="error">Delete project</Button>}
      />
      <SignIn
        blSgnLogo={<Logo />}
        blSgnTitle="Sign in"
        blSgnProviders={<Button btnIsFullWidth>Continue with GitHub</Button>}
        blSgnFooter={
          <>
            New here? <Link href="/join">Create an account</Link>
          </>
        }
      >
        <form onSubmit={signIn}>…</form>
      </SignIn>
      <Pricing>
        <Pricing.Plan
          blPrcTitle="Hobby"
          blPrcPrice="€0"
          blPrcAction={<Button btnIsFullWidth>Start free</Button>}
          blPrcFeatures={['One project', 'Logs for a day']}
        >
          For the thing you’ve been meaning to put online.
        </Pricing.Plan>
        <Pricing.Plan
          blPrcTitle="Team"
          blPrcPrice="€24"
          blPrcPeriod="a month"
          blPrcIsHighlighted
          blPrcAction={
            <Button btnIsFullWidth srfVariant="solid">
              Try it for 14 days
            </Button>
          }
          blPrcFeatures={['Ten projects', 'Logs for 30 days']}
        >
          For a product that people rely on.
        </Pricing.Plan>
      </Pricing>
      <CardBasic crdIsFlush>
        <CardBasic.Body>…</CardBasic.Body>
        <CardBasic.Footer>
          <Button btnSize="sm">Invite someone</Button>
        </CardBasic.Footer>
      </CardBasic>
    </>,
  );

  expect(markup.match(/ms-card__footer/g)).toHaveLength(4);
  expect(markup).toContain('ms-block-pricing__plan--highlighted');
});
