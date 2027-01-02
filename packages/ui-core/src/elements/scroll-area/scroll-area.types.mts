import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import type { ResponsiveValue } from '../elements.types.mjs';
import { SCROLL_AREA__CLASS_NAME_CONFIG } from './scroll-area.constants.mjs';

type ScrollAreaOption<
  TPropName extends
    keyof (typeof SCROLL_AREA__CLASS_NAME_CONFIG)['classNameDefinitionByPropName'],
> = ExtractClassNameFromPropOptions<
  typeof SCROLL_AREA__CLASS_NAME_CONFIG,
  TPropName
>;

interface ScrollAreaStyleProps {
  // value-mapped
  /** Which way it scrolls (responsive); `none`: not at all, the page does */
  scrAxis?: ResponsiveValue<ScrollAreaOption<'scrAxis'>> | null | undefined;
  /** `hover`: a thin bar whose thumb shows while the pointer or the focus is in the area */
  scrScrollbar?: ScrollAreaOption<'scrScrollbar'> | null | undefined;
}

export type { ScrollAreaStyleProps };
