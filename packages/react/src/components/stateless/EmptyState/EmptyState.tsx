import type { EmptyStateStyleProps, SurfaceStyleProps } from '@mainset/ui-core';
import {
  EMPTY_STATE__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
  toneRecipe,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: EMPTY_STATE } = EMPTY_STATE__CLASS_NAME_CONFIG;

type EmptyStateProps = Omit<React.ComponentPropsWithRef<'div'>, 'title'> &
  EmptyStateStyleProps &
  Pick<SurfaceStyleProps, 'srfTheme'> & {
    /** What is missing: "No domains yet", "Couldn’t load the invoices" */
    empTitle: React.ReactNode;
    /** `h2` / `h3` where it heads a page area @default 'p' */
    empTitleAs?: 'p' | 'h2' | 'h3' | undefined;
    /** A plain icon over the title, decorative (hidden from assistive tech) */
    empIcon?: React.ReactNode;
    /** The way out: a button that creates the first one, clears the filters or tries again */
    empActions?: React.ReactNode;
  };

/**
 * What a list, a table or a card shows when it has nothing: a title, one or two sentences
 * (`children`) and the action that changes it. `srfTheme` colors the icon; `error` is for a failed
 * load, which is announced right away (`role="alert"`). `empSize="sm"` inside a card or a table cell.
 *
 * @example
 * <EmptyState empIcon={<Globe />} empTitle="No domains yet" empActions={<Button>Add a domain</Button>}>
 *   Add the address your customers will type.
 * </EmptyState>
 */
function EmptyState({
  empTitle,
  empTitleAs: Title = 'p',
  empIcon,
  empActions,
  srfTheme,

  className,
  children,
  ...props
}: EmptyStateProps) {
  const [classNames, restProps] = extractClassNamesFromProps(
    [EMPTY_STATE__CLASS_NAME_CONFIG],
    props,
  );

  return (
    <div
      role={srfTheme === 'error' ? 'alert' : undefined}
      className={cnx(className, classNames)}
      {...restProps}
    >
      {empIcon && (
        // NOTE: the tone on the icon only: on the root, the actions would take it too
        <span
          className={cnx(
            `${EMPTY_STATE}__icon`,
            srfTheme && [`${EMPTY_STATE}__icon--toned`, toneRecipe(srfTheme)],
          )}
          aria-hidden="true"
        >
          {empIcon}
        </span>
      )}
      <Title className={`${EMPTY_STATE}__title`}>{empTitle}</Title>
      {children && (
        <div className={`${EMPTY_STATE}__description`}>{children}</div>
      )}
      {empActions && (
        <div className={`${EMPTY_STATE}__actions`}>{empActions}</div>
      )}
    </div>
  );
}

export { EmptyState };
export type { EmptyStateProps };
