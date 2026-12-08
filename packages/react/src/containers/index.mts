/*!
 * @license @mainset/react/containers
 * Copyright (c) 2019-present Yevhen Uzhva (mainset).
 *
 * This source code is licensed under the CC-BY-NC-4.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

// The provider system, mounted once at the root: theme, the overlay stack and toasts.

export {
  MainSetContext,
  MainSetProvider,
  MainSetThemeContext,
  useMainSet,
  useOverlay,
  useTheme,
} from './MainSetContext/index.mjs';
export type {
  MainSetContextValue,
  MainSetProviderProps,
  MainSetTheme,
  MainSetThemeContextValue,
} from './MainSetContext/index.mjs';
export { useToast } from './Toast/index.mjs';
export type { ToastContextValue, ToastOptions } from './Toast/index.mjs';
