import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { ANIMATE__CLASS_NAME_CONFIG } from './animate.constants.mjs';

type AnimateConfig = typeof ANIMATE__CLASS_NAME_CONFIG;

interface AnimateStyleProps {
  // value-mapped
  anmState?:
    | ExtractClassNameFromPropOptions<AnimateConfig, 'anmState'>
    | null
    | undefined;
  anmSlide?:
    | ExtractClassNameFromPropOptions<AnimateConfig, 'anmSlide'>
    | null
    | undefined;
  anmZoom?:
    | ExtractClassNameFromPropOptions<AnimateConfig, 'anmZoom'>
    | null
    | undefined;
  anmDuration?:
    | ExtractClassNameFromPropOptions<AnimateConfig, 'anmDuration'>
    | null
    | undefined;
  // boolean
  anmFade?:
    | ExtractClassNameFromPropOptions<AnimateConfig, 'anmFade'>
    | null
    | undefined;
}

export type { AnimateStyleProps };
