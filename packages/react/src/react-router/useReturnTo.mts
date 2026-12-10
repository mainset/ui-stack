'use client';

import { useSearchParams } from 'react-router';

/** The query parameter `SecureRoute` puts the page a visitor wanted in */
const RETURN_TO_PARAM = 'next';

// ASCII controls and whitespace — browsers drop tabs and newlines from a URL,
// so `/\t/evil.com` would turn into `//evil.com` — and backslashes, which
// they read as slashes
const hasUnsafeCharacter = (path: string) =>
  [...path].some((character) => {
    const code = character.charCodeAt(0);
    return code <= 0x20 || code === 0x7f || character === '\\';
  });

/**
 * Whether `path` is a page of this site — so a link can't send anyone elsewhere after signing in
 * (`//evil.com`, `https://…`, `/\evil.com` are all refused).
 */
const isSafeReturnPath = (path: string | null | undefined): path is string =>
  typeof path === 'string' &&
  path.startsWith('/') &&
  !path.startsWith('//') &&
  !hasUnsafeCharacter(path);

/** `path` with the page to come back to in its query */
const withReturnTo = (
  path: string,
  returnTo: string,
  param = RETURN_TO_PARAM,
) =>
  `${path}${path.includes('?') ? '&' : '?'}${new URLSearchParams({ [param]: returnTo })}`;

/**
 * Where to go after signing in: the page `SecureRoute` sent the visitor from, if it's a page of
 * this site, else `fallback`.
 *
 * @example
 * const returnTo = useReturnTo('/app');
 * await signIn(credentials);
 * navigate(returnTo, { replace: true });
 */
function useReturnTo(fallback: string, param = RETURN_TO_PARAM): string {
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get(param);

  return isSafeReturnPath(returnTo) ? returnTo : fallback;
}

export { RETURN_TO_PARAM, isSafeReturnPath, useReturnTo, withReturnTo };
