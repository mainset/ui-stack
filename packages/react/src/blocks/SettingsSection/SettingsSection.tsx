import React from 'react';

import { CardBasic } from '../../elements/CardBasic/index.mjs';
import { Flex } from '../../elements/Flex/index.mjs';
import { Cluster, HStack, Stack } from '../../elements/Stack/index.mjs';
import { TextSection } from '../../elements/Typography/index.mjs';
import type { PolymorphicProps } from '../../elements/utils/index.mjs';
import { PageHeader } from '../PageHeader/index.mjs';

type SettingsSectionElementType = 'section' | 'form';

type SettingsSectionOwnProps = {
  blStsTitle: React.ReactNode;
  /** Its level, never its size: 16px @default 'h2' */
  blStsTitleAs?: 'h2' | 'h3' | undefined;
  /** A sentence under the title */
  blStsLead?: React.ReactNode;
  /** Beside the title: a status ("Verified"), a count */
  blStsBadge?: React.ReactNode;
  /** At the inline end of the title: "Add a member" */
  blStsHeaderActions?: React.ReactNode;
  /** The buttons that save or send it, in the footer */
  blStsActions?: React.ReactNode;
  /** A word about saving, at the start of the footer: a limit, a consequence, "Saved" */
  blStsNote?: React.ReactNode;
};

type SettingsSectionProps<C extends SettingsSectionElementType = 'section'> =
  PolymorphicProps<'blStsAs', C, SettingsSectionOwnProps>;

/**
 * One group of settings as a card: a title, the fields (`children`) and a footer with its buttons.
 * `blStsAs="form"` makes the card the form itself.
 *
 * @example
 * <SettingsSection
 *   blStsAs="form"
 *   onSubmit={save}
 *   blStsTitle="Project"
 *   blStsLead="Shown to everyone in the workspace."
 *   blStsActions={<Button type="submit" srfVariant="solid">Save</Button>}
 * >
 *   <Field fldLabel="Name"><Input name="name" /></Field>
 * </SettingsSection>
 */
function SettingsSection<C extends SettingsSectionElementType = 'section'>({
  blStsAs,
  blStsTitle,
  blStsTitleAs = 'h2',
  blStsLead,
  blStsBadge,
  blStsHeaderActions,
  blStsActions,
  blStsNote,

  children,
  ...props
}: SettingsSectionProps<C>) {
  const titleId = React.useId();

  return (
    <CardBasic
      srfAs={(blStsAs ?? 'section') as 'section'}
      crdIsFlush
      aria-labelledby={titleId}
      {...(props as React.ComponentPropsWithRef<'section'>)}
    >
      <CardBasic.Body>
        <Stack layGapSize="base">
          <PageHeader
            blPghTitle={blStsTitle}
            blPghTitleAs={blStsTitleAs}
            blPghTitleSize="base"
            blPghTitleId={titleId}
            blPghBadge={blStsBadge}
            blPghActions={blStsHeaderActions}
          >
            {blStsLead}
          </PageHeader>
          {children}
        </Stack>
      </CardBasic.Body>
      {(blStsActions || blStsNote) && (
        <CardBasic.Footer>
          {/* NOTE: a long note wraps beside the buttons; on a phone they go under it, at the end */}
          <HStack flxWrap={{ base: 'wrap', md: 'nowrap' }} layGapSize="xs">
            <Flex.Item flxGrow={1}>
              <TextSection txtAs="div" txtSize="sm" txtColor="muted">
                {blStsNote}
              </TextSection>
            </Flex.Item>
            <Cluster
              layGapSize="xs"
              style={{ flexShrink: 0, marginInlineStart: 'auto' }}
            >
              {blStsActions}
            </Cluster>
          </HStack>
        </CardBasic.Footer>
      )}
    </CardBasic>
  );
}

export { SettingsSection };
export type { SettingsSectionProps };
