import type { DescriptionListStyleProps } from '@mainset/ui-core';
import {
  DESCRIPTION_LIST__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: DESCRIPTION_LIST } = DESCRIPTION_LIST__CLASS_NAME_CONFIG;

type DescriptionListProps = React.ComponentPropsWithRef<'dl'> &
  DescriptionListStyleProps;

/**
 * The facts of one thing (created, region, plan) as a `dl`: `DescriptionList.Item`s, a term and its
 * value each. `dlsLayout`: `row` (default) puts the value beside its term, and under it where the
 * list is too narrow for both; `stacked` always under it.
 *
 * @example
 * <DescriptionList dlsIsDivided>
 *   <DescriptionList.Item dlsTerm="Region">Frankfurt</DescriptionList.Item>
 *   <DescriptionList.Item dlsTerm="Plan">Team</DescriptionList.Item>
 * </DescriptionList>
 */
function DescriptionList({ className, ...props }: DescriptionListProps) {
  const [classNames, restProps] = extractClassNamesFromProps(
    [DESCRIPTION_LIST__CLASS_NAME_CONFIG],
    props,
  );

  return <dl className={cnx(className, classNames)} {...restProps} />;
}

type DescriptionListItemProps = React.ComponentPropsWithRef<'div'> & {
  /** What the value (`children`) is, e.g. "Region" */
  dlsTerm: React.ReactNode;
};

function DescriptionListItem({
  dlsTerm,
  className,
  children,
  ...props
}: DescriptionListItemProps) {
  return (
    <div className={cnx(className, `${DESCRIPTION_LIST}__item`)} {...props}>
      <dt className={`${DESCRIPTION_LIST}__term`}>{dlsTerm}</dt>
      <dd className={`${DESCRIPTION_LIST}__value`}>{children}</dd>
    </div>
  );
}

DescriptionList.Item = DescriptionListItem;

export { DescriptionList };
export type { DescriptionListItemProps, DescriptionListProps };
