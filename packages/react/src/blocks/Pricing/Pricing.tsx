import type { BlockPricingPlanStyleProps } from '@mainset/ui-core';
import {
  BLOCK_PRICING_PLAN__CLASS_NAME_CONFIG,
  BLOCK_PRICING__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
  toneRecipe,
} from '@mainset/ui-core';
import React from 'react';

import { CardBasic } from '../../elements/CardBasic/index.mjs';
import { ListBasic } from '../../elements/ListBasic/index.mjs';
import { Stack } from '../../elements/Stack/index.mjs';
import { Heading, TextSection } from '../../elements/Typography/index.mjs';

const { baseClass: PRICING } = BLOCK_PRICING__CLASS_NAME_CONFIG;

type PricingProps = React.ComponentPropsWithRef<'ul'>;

/**
 * Plans side by side, as many in a row as fit. Their prices, buttons and features stay on one line
 * from plan to plan, however long the text above them.
 *
 * @example
 * <Pricing>
 *   <Pricing.Plan
 *     blPrcTitle="Team"
 *     blPrcPrice="€24"
 *     blPrcPeriod="a month"
 *     blPrcAction={<Button btnIsFullWidth>Start with Team</Button>}
 *     blPrcFeatures={['Ten projects', 'Logs for 30 days']}
 *   >
 *     For a product that people rely on.
 *   </Pricing.Plan>
 * </Pricing>
 */
function Pricing({ className, ...props }: PricingProps) {
  return <ul role="list" className={cnx(className, PRICING)} {...props} />;
}

type PricingPlanProps = Omit<React.ComponentPropsWithRef<'li'>, 'title'> &
  BlockPricingPlanStyleProps & {
    /** The plan's name */
    blPrcTitle: React.ReactNode;
    /** @default 'h3' */
    blPrcTitleAs?: 'h2' | 'h3' | undefined;
    /** Beside the name: "Most popular" */
    blPrcBadge?: React.ReactNode;
    /** Formatted: "€24", "Let’s talk" */
    blPrcPrice: React.ReactNode;
    /** After the price: "a month", "per seat, billed yearly" */
    blPrcPeriod?: React.ReactNode;
    /** A full-width button */
    blPrcAction?: React.ReactNode;
    /** What is in it, a line each */
    blPrcFeatures?: readonly React.ReactNode[] | undefined;
  };

function PricingPlan({
  blPrcTitle,
  blPrcTitleAs = 'h3',
  blPrcBadge,
  blPrcPrice,
  blPrcPeriod,
  blPrcAction,
  blPrcFeatures,

  className,
  children,
  ...props
}: PricingPlanProps) {
  const [classNames, restProps] = extractClassNamesFromProps(
    [BLOCK_PRICING_PLAN__CLASS_NAME_CONFIG],
    props,
  );

  return (
    <CardBasic srfAs="li" className={cnx(className, classNames)} {...restProps}>
      <Stack className={`${PRICING}__header`} layGapSize="xs">
        <div className={`${PRICING}__title`}>
          <Heading hAs={blPrcTitleAs} txtSize="base">
            {blPrcTitle}
          </Heading>
          {blPrcBadge}
        </div>
        {children && (
          <TextSection txtAs="p" txtSize="sm" txtColor="muted">
            {children}
          </TextSection>
        )}
      </Stack>
      <p className={`${PRICING}__price`}>
        <TextSection txtSize="xxl" txtWeight="semibold">
          {blPrcPrice}
        </TextSection>
        {blPrcPeriod && (
          <TextSection txtSize="sm" txtColor="muted">
            {blPrcPeriod}
          </TextSection>
        )}
      </p>
      {blPrcAction && <div className={`${PRICING}__action`}>{blPrcAction}</div>}
      {blPrcFeatures && (
        <Stack
          stkAs="ul"
          role="list"
          // NOTE: gray check marks: the color is for the plan's button
          className={cnx(`${PRICING}__features`, toneRecipe('muted'))}
          layGapSize="xs"
        >
          {blPrcFeatures.map((feature, index) => (
            <ListBasic.Item key={index} lstIcon={<CheckIcon />}>
              <TextSection txtSize="sm">{feature}</TextSection>
            </ListBasic.Item>
          ))}
        </Stack>
      )}
    </CardBasic>
  );
}

const CheckIcon = () => (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3.5 8.4l3 3 6-6.4" />
  </svg>
);

Pricing.Plan = PricingPlan;

export { Pricing };
export type { PricingPlanProps, PricingProps };
