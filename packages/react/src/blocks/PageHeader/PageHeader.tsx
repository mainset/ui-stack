import { BLOCK_PAGE_HEADER__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import type { HeadingProps } from '../../elements/Typography/index.mjs';
import { Heading, TextSection } from '../../elements/Typography/index.mjs';

const { baseClass: PAGE_HEADER } = BLOCK_PAGE_HEADER__CLASS_NAME_CONFIG;

type PageHeaderProps = Omit<React.ComponentPropsWithRef<'header'>, 'title'> & {
  blPghTitle: React.ReactNode;
  /** The level, and its size: `h2` heads a section, `h3` a panel @default 'h1' */
  blPghTitleAs?: 'h1' | 'h2' | 'h3' | undefined;
  /** Another size than its level's */
  blPghTitleSize?: HeadingProps['txtSize'];
  /** For an `aria-labelledby` */
  blPghTitleId?: string | undefined;
  /** Beside the title: a status, a plan */
  blPghBadge?: React.ReactNode;
  /** Above the title: where the page sits */
  blPghBreadcrumb?: React.ReactNode;
  /** At the inline end, the main action last; under the text on a narrow screen */
  blPghActions?: React.ReactNode;
};

/**
 * The top of a page or of a section: its title, a sentence about it (`children`) and what can be
 * done with it.
 *
 * @example
 * <PageHeader blPghTitle="Deploys" blPghActions={<Button srfVariant="solid">Deploy</Button>}>
 *   Every release of this project, newest first.
 * </PageHeader>
 */
function PageHeader({
  blPghTitle,
  blPghTitleAs = 'h1',
  blPghTitleSize,
  blPghTitleId,
  blPghBadge,
  blPghBreadcrumb,
  blPghActions,

  className,
  children,
  ...props
}: PageHeaderProps) {
  return (
    <header className={cnx(className, PAGE_HEADER)} {...props}>
      {blPghBreadcrumb && (
        <div className={`${PAGE_HEADER}__breadcrumb`}>{blPghBreadcrumb}</div>
      )}
      <div className={`${PAGE_HEADER}__text`}>
        <div className={`${PAGE_HEADER}__title`}>
          <Heading
            hAs={blPghTitleAs}
            txtSize={blPghTitleSize}
            id={blPghTitleId}
          >
            {blPghTitle}
          </Heading>
          {blPghBadge}
        </div>
        {children && (
          <TextSection
            txtAs="p"
            txtSize="sm"
            txtColor="muted"
            txtIsReadableWidth
          >
            {children}
          </TextSection>
        )}
      </div>
      {blPghActions && (
        <div className={`${PAGE_HEADER}__actions`}>{blPghActions}</div>
      )}
    </header>
  );
}

export { PageHeader };
export type { PageHeaderProps };
