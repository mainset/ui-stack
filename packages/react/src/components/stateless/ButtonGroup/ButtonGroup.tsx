import type { ButtonGroupStyleProps } from '@mainset/ui-core';
import {
  BUTTON_GROUP__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

type ButtonGroupProps = React.ComponentPropsWithRef<'div'> &
  ButtonGroupStyleProps;

/**
 * `Button`s of one size that belong together, joined with a hairline between them: a `group`, named
 * by its `aria-label`. A split button is an action and an icon button that opens a `Menu`. For one
 * choice out of a few, use `SegmentedControl`.
 *
 * @example
 * <ButtonGroup aria-label="Deploy">
 *   <Button srfVariant="solid">Deploy</Button>
 *   <Menu mnuAlign="end">
 *     <Menu.Trigger>
 *       <Button srfVariant="solid" btnIsIcon aria-label="More ways to deploy">
 *         <ChevronDown />
 *       </Button>
 *     </Menu.Trigger>
 *     <Menu.List>
 *       <Menu.Item>Deploy without the cache</Menu.Item>
 *     </Menu.List>
 *   </Menu>
 * </ButtonGroup>
 */
function ButtonGroup({ className, ...props }: ButtonGroupProps) {
  const [classNames, restProps] = extractClassNamesFromProps(
    [BUTTON_GROUP__CLASS_NAME_CONFIG],
    props,
  );

  return (
    <div role="group" className={cnx(className, classNames)} {...restProps} />
  );
}

export { ButtonGroup };
export type { ButtonGroupProps };
