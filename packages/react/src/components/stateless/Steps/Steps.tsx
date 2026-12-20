import type { StepState } from '@mainset/ui-core';
import { STEPS__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { VisuallyHidden } from '../../../elements/VisuallyHidden/index.mjs';

const { baseClass: STEPS } = STEPS__CLASS_NAME_CONFIG;

type StepsProps = React.ComponentPropsWithRef<'ol'> & {
  /** The step the person is on, from 1; the ones before it are complete */
  stpCurrent: number;
  /** Read after a complete step's label, e.g. "Your name, completed" @default 'completed' */
  stpCompletedLabel?: string | undefined;
};

const stepState = (step: number, current: number): StepState => {
  if (step < current) return 'complete';
  return step === current ? 'current' : 'upcoming';
};

/**
 * Where a person is in a short flow (a wizard, an onboarding): a list of numbered steps, the ones
 * before {stpCurrent} complete. Each child (a `Steps.Item`) becomes a step. Name the list with an
 * `aria-label`.
 *
 * @example
 * <Steps stpCurrent={2} aria-label="Setup">
 *   <Steps.Item>Your name</Steps.Item>
 *   <Steps.Item>Your workspace</Steps.Item>
 * </Steps>
 */
function Steps({
  stpCurrent,
  stpCompletedLabel = 'completed',

  className,
  children,
  ...props
}: StepsProps) {
  const items = React.Children.toArray(children);

  return (
    <ol className={cnx(className, STEPS)} {...props}>
      {items.map((item, index) => {
        const step = index + 1;
        const state = stepState(step, stpCurrent);

        return (
          <li
            key={
              React.isValidElement(item) && item.key !== null ? item.key : index
            }
            className={`${STEPS}__item`}
            data-state={state}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className={`${STEPS}__marker`} aria-hidden="true">
              {state === 'complete' ? (
                <svg
                  viewBox="0 0 16 16"
                  focusable="false"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              ) : (
                step
              )}
            </span>
            {item}
            {state === 'complete' && (
              <VisuallyHidden>{`, ${stpCompletedLabel}`}</VisuallyHidden>
            )}
          </li>
        );
      })}
    </ol>
  );
}

type StepsItemProps = React.ComponentPropsWithRef<'span'>;

/** A step's label: keep it short, it truncates */
function StepsItem({ className, ...props }: StepsItemProps) {
  return <span className={cnx(className, `${STEPS}__label`)} {...props} />;
}

Steps.Item = StepsItem;

export { Steps };
export type { StepsItemProps, StepsProps };
