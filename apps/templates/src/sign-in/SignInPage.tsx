import { SignIn } from '@mainset/react/blocks';
import { Button, Field } from '@mainset/react/components';
import { Input, Link, Section, Stack } from '@mainset/react/elements';
import { GitBranch, KeyRound } from 'lucide-react';
import React from 'react';
import { Link as RouterLink } from 'react-router';

import { Logo } from '../landing/Logo';

const SignInPage = () => (
  <Section
    secAs="main"
    style={{
      display: 'grid',
      alignItems: 'center',
      minBlockSize: '100vh',
      padding: 'var(--ms-spacing-scale-component-sm)',
    }}
  >
    <SignIn
      blSgnLogo={<Logo />}
      blSgnTitle="Sign in"
      blSgnLead="Your deploys carried on without you."
      blSgnProviders={
        <>
          <Button btnIsFullWidth btnIconStart={<GitBranch aria-hidden />}>
            Continue with your Git account
          </Button>
          <Button btnIsFullWidth btnIconStart={<KeyRound aria-hidden />}>
            Use a passkey
          </Button>
        </>
      }
      blSgnFooter={
        <>
          New here?{' '}
          <Link lnkAs={RouterLink} to="/landing">
            Create an account
          </Link>
        </>
      }
    >
      <Stack
        stkAs="form"
        layGapSize="base"
        onSubmit={(event) => event.preventDefault()}
      >
        <Field fldLabel="Work email">
          <Input name="email" type="email" autoComplete="username" required />
        </Field>
        <Field fldLabel="Password">
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </Field>
        <Button type="submit" srfVariant="solid" btnIsFullWidth>
          Sign in
        </Button>
      </Stack>
    </SignIn>
  </Section>
);

export { SignInPage };
