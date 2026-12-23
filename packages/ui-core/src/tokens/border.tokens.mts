const BORDER_RADIUS__TOKENS = {
  pill: '624.9375rem', // 9999px (Capsule shaped buttons, badges)
  circle: '50%', // Perfect circles for avatars
  // by role, so corners nest: a part's radius is its container's minus the room between them
  xxs: '0.25rem', // 4px (checkboxes, inline code, keys)
  xs: '0.375rem', // 6px (badges, small controls, tooltips)
  sm: '0.5rem', // 8px (controls, menu items)
  base: '0.75rem', // 12px (cards, menus, popovers)
  lg: '1rem', // 16px (dialogs)
  xl: '1.25rem', // 20px
  xxl: '1.5rem', // 24px
} as const;

const BORDER_WIDTH__TOKENS = {
  xs: '0.015rem', // ~0.25px (Ultra-hairline for high-DPR displays)
  sm: '0.031rem', // ~0.5px (Hairline for retina displays)
  base: '0.063rem', // 1px (Standard border)
  lg: '0.125rem', // 2px (Thick border)
  xl: '0.25rem', // 4px (Extra thick border)
} as const;

export { BORDER_RADIUS__TOKENS, BORDER_WIDTH__TOKENS };
