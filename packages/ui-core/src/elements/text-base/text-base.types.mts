import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import type { ElementColor, ResponsiveValue } from '../elements.types.mjs';
import { TEXT_BASE__CLASS_NAME_CONFIG } from './text-base.constants.mjs';

interface TextStyleProps {
  // value-mapped
  txtAlign?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtAlign'
      >
    | null
    | undefined;
  txtColor?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtColor'
      >
    | null
    | undefined;
  txtColorHover?: ElementColor | null | undefined;
  txtFamily?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtFamily'
      >
    | null
    | undefined;
  txtLeading?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtLeading'
      >
    | null
    | undefined;
  // responsive, e.g. `{ base: 'base', md: 'lg' }`
  txtSize?:
    | ResponsiveValue<
        ExtractClassNameFromPropOptions<
          typeof TEXT_BASE__CLASS_NAME_CONFIG,
          'txtSize'
        >
      >
    | null
    | undefined;
  txtTransform?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtTransform'
      >
    | null
    | undefined;
  txtWeight?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtWeight'
      >
    | null
    | undefined;
  txtVariant?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtVariant'
      >
    | null
    | undefined;
  txtWrap?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtWrap'
      >
    | null
    | undefined;
  // boolean
  txtIsTruncated?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtIsTruncated'
      >
    | null
    | undefined;
  /** At most `--ms-text-readable-width` wide (~70 characters), for long-form paragraphs */
  txtIsReadableWidth?:
    | ExtractClassNameFromPropOptions<
        typeof TEXT_BASE__CLASS_NAME_CONFIG,
        'txtIsReadableWidth'
      >
    | null
    | undefined;
}

export type { TextStyleProps };
