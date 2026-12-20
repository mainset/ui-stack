import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { SEGMENTED_CONTROL__CLASS_NAME_CONFIG } from './segmented-control.constants.mjs';

type SegmentedControlConfig = typeof SEGMENTED_CONTROL__CLASS_NAME_CONFIG;

interface SegmentedControlStyleProps {
  // boolean
  /** The track fills its container, the segments share it equally */
  sgcIsFullWidth?:
    | ExtractClassNameFromPropOptions<SegmentedControlConfig, 'sgcIsFullWidth'>
    | null
    | undefined;
  // value-mapped
  sgcSize?:
    | ExtractClassNameFromPropOptions<SegmentedControlConfig, 'sgcSize'>
    | null
    | undefined;
}

export type { SegmentedControlStyleProps };
