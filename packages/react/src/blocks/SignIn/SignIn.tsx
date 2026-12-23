import { BLOCK_SIGN_IN__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { CardBasic } from '../../elements/CardBasic/index.mjs';
import { Stack } from '../../elements/Stack/index.mjs';
import { TextSection } from '../../elements/Typography/index.mjs';
import { PageHeader } from '../PageHeader/index.mjs';

const { baseClass: SIGN_IN } = BLOCK_SIGN_IN__CLASS_NAME_CONFIG;

type SignInProps = Omit<React.ComponentPropsWithRef<'div'>, 'title'> & {
  blSgnTitle: React.ReactNode;
  /** @default 'h1' */
  blSgnTitleAs?: 'h1' | 'h2' | undefined;
  /** A sentence under the title */
  blSgnLead?: React.ReactNode;
  /** Above the card */
  blSgnLogo?: React.ReactNode;
  /** Other ways in, a full-width button each: "Continue with GitHub" */
  blSgnProviders?: React.ReactNode;
  /** Between the providers and the form @default 'or' */
  blSgnDividerLabel?: React.ReactNode;
  /** Along the bottom of the card: "New here? Create an account" */
  blSgnFooter?: React.ReactNode;
};

/**
 * Signing in, signing up, a code, a new password: a logo over a narrow card with other ways in and
 * your form (`children`). It has no page of its own: put it in one.
 *
 * @example
 * <SignIn
 *   blSgnLogo={<Logo />}
 *   blSgnTitle="Sign in"
 *   blSgnProviders={<Button btnIsFullWidth>Continue with GitHub</Button>}
 *   blSgnFooter={<>New here? <Link href="/join">Create an account</Link></>}
 * >
 *   <form onSubmit={signIn}>…</form>
 * </SignIn>
 */
function SignIn({
  blSgnTitle,
  blSgnTitleAs = 'h1',
  blSgnLead,
  blSgnLogo,
  blSgnProviders,
  blSgnDividerLabel = 'or',
  blSgnFooter,

  className,
  children,
  ...props
}: SignInProps) {
  return (
    <div className={cnx(className, SIGN_IN)} {...props}>
      {blSgnLogo && <div className={`${SIGN_IN}__logo`}>{blSgnLogo}</div>}
      <CardBasic crdIsFlush>
        <CardBasic.Body>
          <Stack layGapSize="base">
            <PageHeader blPghTitle={blSgnTitle} blPghTitleAs={blSgnTitleAs}>
              {blSgnLead}
            </PageHeader>
            {blSgnProviders && (
              <div className={`${SIGN_IN}__providers`}>{blSgnProviders}</div>
            )}
            {blSgnProviders && children && (
              <div className={`${SIGN_IN}__divider`}>{blSgnDividerLabel}</div>
            )}
            {children}
          </Stack>
        </CardBasic.Body>
        {blSgnFooter && (
          <CardBasic.Footer>
            <TextSection txtAs="p" txtSize="sm" txtColor="muted">
              {blSgnFooter}
            </TextSection>
          </CardBasic.Footer>
        )}
      </CardBasic>
    </div>
  );
}

export { SignIn };
export type { SignInProps };
