import type {
  BackgroundStyleProps,
  BorderStyleProps,
  ButtonStyleProps,
  ElementPlainSize,
  HoverStyleProps,
  SurfaceStyleProps,
} from '@mainset/ui-core';
import { BUTTON__RECIPE_CONFIGS } from '@mainset/ui-core';
import type React from 'react';

import type { ButtonElementType } from '../../../elements/ButtonBasic/index.mjs';
import type { ButtonIconProps } from '../../../elements/ButtonBasic/render-button.mjs';
import { renderButton } from '../../../elements/ButtonBasic/render-button.mjs';
import type { PolymorphicProps } from '../../../elements/utils/index.mjs';

type ButtonOwnProps = SurfaceStyleProps &
  BackgroundStyleProps &
  BorderStyleProps &
  ButtonStyleProps &
  ButtonIconProps &
  HoverStyleProps & {
    /**
     * The action runs: a spinner over the label, and clicks do nothing. It stays focusable, so the
     * focus isn't lost while it waits
     */
    btnIsPending?: boolean | undefined;
    btnSize?: ElementPlainSize | undefined;
  };

// `btnAs="a"` / `btnAs={Link}` keeps the button look on a link
type ButtonProps<C extends ButtonElementType = 'button'> = PolymorphicProps<
  'btnAs',
  C,
  ButtonOwnProps
>;

const ignoreClick = (event: React.MouseEvent) => event.preventDefault();

/**
 * Button = Surface (tone × variant) + Control (size) + button behaviour, as one element:
 * a single class-name pass over `BUTTON__RECIPE_CONFIGS` (the same classes as `buttonRecipe()`
 * from `@mainset/ui-core`, so it can be rendered without React too).
 */
function Button<C extends ButtonElementType = 'button'>({
  btnSize = 'base',
  btnIsPending,
  btnIsDisabled,
  srfHover = 'all',

  ...props
}: ButtonProps<C>) {
  return renderButton(BUTTON__RECIPE_CONFIGS, {
    'aria-busy': btnIsPending || undefined,
    ...props,
    srfHover,
    ctlSize: btnSize,
    btnIsDisabled,
    // NOTE: not `disabled`, which drops the focus; Enter in a field clicks the submit button too
    ...(btnIsPending && { 'aria-disabled': true, onClick: ignoreClick }),
  });
}

export { Button };
export type { ButtonProps };
