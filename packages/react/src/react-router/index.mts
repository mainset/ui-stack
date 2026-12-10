/*!
 * @license @mainset/react/react-router
 * Copyright (c) 2019-present Yevhen Uzhva (mainset).
 *
 * This source code is licensed under the CC-BY-NC-4.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

// What needs React Router (an optional peer): the rest of the package doesn't.

export { SecureRoute } from './SecureRoute/SecureRoute.js';
export type { SecureRouteProps } from './SecureRoute/SecureRoute.js';
export {
  RETURN_TO_PARAM,
  isSafeReturnPath,
  useReturnTo,
  withReturnTo,
} from './useReturnTo.mjs';
