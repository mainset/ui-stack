// Letters that stay one character when their accents are split off (`normalize('NFD')`)
const PLAIN_LETTERS: Record<string, string> = {
  ł: 'l',
  ø: 'o',
  đ: 'd',
  ß: 'ss',
  æ: 'ae',
  œ: 'oe',
};
const ACCENT_RE = /[\u0300-\u036f]/g;
const UNSPLIT_LETTER_RE = /[łøđßæœ]/g;
const WORD_BREAK_RE = /[^\p{L}\p{N}]+/gu;

/** Lower case, without accents: `Łódź` → `lodz` */
const foldText = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(ACCENT_RE, '')
    .replace(UNSPLIT_LETTER_RE, (letter) => PLAIN_LETTERS[letter] ?? letter);

/**
 * The {items} whose text contains every word of {query}, ignoring case and accents, in their
 * order, except that those where each word starts a word of the text come first: "pol" finds
 * Poland before Monopoly. An empty {query} finds everything.
 */
function searchByText<T>(
  items: readonly T[],
  query: string,
  getText: (item: T) => string,
): readonly T[] {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  if (!words.length) return items;

  const starting: T[] = [];
  const containing: T[] = [];

  items.forEach((item) => {
    const text = foldText(getText(item));
    if (!words.every((word) => text.includes(word))) return;

    const spacedText = ` ${text.replace(WORD_BREAK_RE, ' ')}`;
    const isAtWordStarts = words.every((word) =>
      spacedText.includes(
        ` ${word.replace(WORD_BREAK_RE, ' ').replace(/^ /, '')}`,
      ),
    );
    (isAtWordStarts ? starting : containing).push(item);
  });

  return [...starting, ...containing];
}

export { foldText, searchByText };
