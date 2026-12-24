import type { BadgeStyleProps } from '../elements/badge/index.mjs';
import { BADGE__CLASS_NAME_CONFIG } from '../elements/badge/index.mjs';
import { cnx, composeClassNames } from '../utils/index.mjs';
import type { SurfaceRecipeProps } from './surface.recipe.mjs';
import { SURFACE__RECIPE_CONFIGS } from './surface.recipe.mjs';
import { toneRecipe } from './tone.recipe.mjs';

type BadgeRecipeProps = BadgeStyleProps & SurfaceRecipeProps;

/** Badge = surface (tone × variant) + badge (size), in one pass */
const BADGE__RECIPE_CONFIGS = [
  ...SURFACE__RECIPE_CONFIGS,
  BADGE__CLASS_NAME_CONFIG,
];

/**
 * Badge = surface (tone × variant) + badge (size).
 *
 * @example
 * badgeRecipe({ srfTheme: 'success', srfVariant: 'soft', bdgSize: 'sm' })
 * // → "ms-background ms-border ms-surface ms-surface--variant-soft ms-badge ms-badge--size-sm
 * //    ms-tone-success"
 */
function badgeRecipe({ srfTheme, ...props }: BadgeRecipeProps = {}) {
  return cnx(
    composeClassNames(BADGE__RECIPE_CONFIGS, props),
    toneRecipe(srfTheme),
  );
}

export { BADGE__RECIPE_CONFIGS, badgeRecipe };
export type { BadgeRecipeProps };
