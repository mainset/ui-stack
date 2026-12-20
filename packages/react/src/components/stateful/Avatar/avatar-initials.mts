/**
 * The first letter of a word, by code point, so a letter outside the BMP (an emoji, some
 * scripts) stays whole.
 */
function firstLetter(word = ''): string {
  const codePoint = word.codePointAt(0);
  return codePoint === undefined ? '' : String.fromCodePoint(codePoint);
}

/**
 * Up to two initials of a name: the first letters of its first and last words, upper-cased.
 */
function avatarInitials(name: string | undefined): string {
  const words = (name ?? '').trim().split(/\s+/u).filter(Boolean);
  const firstWord = words.shift();
  // NOTE: `undefined` for a one-word name, so it gets one initial
  const lastWord = words.pop();

  return `${firstLetter(firstWord)}${firstLetter(lastWord)}`.toLocaleUpperCase();
}

export { avatarInitials };
