import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { DESCRIPTION_LIST__CLASS_NAME_CONFIG } from './description-list.constants.mjs';

type DescriptionListConfig = typeof DESCRIPTION_LIST__CLASS_NAME_CONFIG;

interface DescriptionListStyleProps {
  // boolean
  /** A hairline between rows */
  dlsIsDivided?:
    | ExtractClassNameFromPropOptions<DescriptionListConfig, 'dlsIsDivided'>
    | null
    | undefined;
  // value-mapped
  /**
   * `row`: the value beside its term, under it where the list is too narrow for both;
   * `stacked`: always under it
   */
  dlsLayout?:
    | ExtractClassNameFromPropOptions<DescriptionListConfig, 'dlsLayout'>
    | null
    | undefined;
}

export type { DescriptionListStyleProps };
