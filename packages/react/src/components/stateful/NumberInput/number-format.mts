// Numbers as people write them in a locale: written with Intl, read back from free text

/** How many decimals a number is written with: 2 for 0.25, 0 for 5 */
function countDecimals(value: number) {
  const [, fraction = '', exponent = '0'] =
    /^-?\d*\.?(\d*)(?:e([+-]?\d+))?$/.exec(String(value)) ?? [];

  return Math.max(0, fraction.length - Number(exponent));
}

/** Rounds to {digits} decimals by the written number, so 0.1 + 0.2 is 0.3 and 1.005 is 1.01 */
function roundTo(value: number, digits: number) {
  const shifted = Number(`${Math.abs(value)}e${digits}`);
  // NOTE: written with an exponent from here on (`1e+21`, or `NaN`), and too large to have noise
  if (!(shifted < 1e21)) return value;

  const rounded = Number(`${Math.round(shifted)}e-${digits}`);
  // NOTE: `+ 0`: never a negative zero
  return Math.sign(value) * rounded + 0;
}

// Written by the format around the number: a currency, a unit in its plural forms, a sign
const PLURAL_SAMPLES = [0, 1, 2, 3, 5, -12345.6];
const NUMBER_PARTS = ['integer', 'group', 'decimal', 'fraction', 'minusSign'];

// Marks that turn the reading direction, spaces of every width and Swiss apostrophes
const IGNORED_RE = /[\s\u061c\u200e\u200f'’]/g;
// "1234", "1,234,567", "12,34,567"; "" before a decimal mark (".5")
const GROUPED_INTEGER_RE = /^(?:\d*|\d{1,3}([.,])\d{2,3}(?:\1\d{2,3})*)$/;
const MINUS_RE = /^[-\u2010-\u2013\u2212]|[-\u2212]$/;

interface NumberFormat {
  format: (value: number) => string;
  /** `null` for an empty text, `NaN` for one that isn't a number */
  parse: (text: string) => number | null;
  hasDecimals: boolean;
}

/**
 * Writes and reads numbers in a locale. Without decimals set in {options} (or by its currency),
 * there are as many as {step} has.
 */
function createNumberFormat(
  locale: string | undefined,
  options: Intl.NumberFormatOptions,
  step: number,
): NumberFormat {
  const isPercent = options.style === 'percent';
  const hasOwnDecimals =
    options.style === 'currency' ||
    options.minimumFractionDigits !== undefined ||
    options.maximumFractionDigits !== undefined ||
    options.maximumSignificantDigits !== undefined;
  const numberFormat = new Intl.NumberFormat(locale, {
    ...(!hasOwnDecimals && {
      maximumFractionDigits: Math.max(
        0,
        countDecimals(step) - (isPercent ? 2 : 0),
      ),
    }),
    ...options,
  });

  const { maximumFractionDigits = 20 } = numberFormat.resolvedOptions();

  // The locale's digits and decimal mark as `0-9` and `.` / `,`; what isn't the number, left out
  const normalize = (text: string) => {
    const digits = [
      ...new Intl.NumberFormat(locale, { useGrouping: false }).format(
        9876543210,
      ),
    ].reverse();
    const surroundings = new Set(
      PLURAL_SAMPLES.flatMap((sample) =>
        numberFormat
          .formatToParts(sample)
          .filter(({ type }) => !NUMBER_PARTS.includes(type))
          .map(({ value }) => value.toLowerCase().trim()),
      ),
    );
    if (options.currency) surroundings.add(options.currency.toLowerCase());

    let normalized = text.toLowerCase();
    [...surroundings]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .forEach((surrounding) => {
        normalized = normalized.split(surrounding).join('');
      });

    return [...normalized.replace(IGNORED_RE, '')]
      .map((character) => {
        const digit = digits.indexOf(character);
        if (digit !== -1) return String(digit);
        if (character === '٫') return '.';
        return character === '٬' ? ',' : character;
      })
      .join('');
  };

  const parse = (text: string) => {
    if (!text.trim()) return null;

    const normalized = normalize(text);
    const isNegative = MINUS_RE.test(normalized);
    const unsigned = normalized.replace(MINUS_RE, '').replace(/^\+/, '');
    if (!/^[\d.,]*\d[\d.,]*$/.test(unsigned)) return NaN;

    const separators = unsigned.replace(/\d/g, '');
    const lastSeparator = separators[separators.length - 1] ?? '';
    const lastIndex = unsigned.lastIndexOf(lastSeparator);
    const isOnce = separators.split(lastSeparator).length === 2;
    const decimalMark = new Intl.NumberFormat(locale)
      .formatToParts(0.5)
      .find(({ type }) => type === 'decimal')?.value;
    // NOTE: the last mark is the decimal one, unless it can only be a thousands separator here:
    // "1.234" is 1234 in German, but "1.5" is what someone used to another keyboard means by 1,5
    const isDecimal =
      isOnce &&
      (separators.length > 1 ||
        lastSeparator === normalize(decimalMark ?? '.') ||
        unsigned.length - lastIndex - 1 !== 3);
    const integer = isDecimal ? unsigned.slice(0, lastIndex) : unsigned;
    const fraction = isDecimal ? unsigned.slice(lastIndex + 1) : '';
    if (!GROUPED_INTEGER_RE.test(integer)) return NaN;

    const amount = Number(`${integer.replace(/[.,]/g, '')}.${fraction}`);

    return roundTo(
      (isNegative ? -amount : amount) / (isPercent ? 100 : 1),
      maximumFractionDigits + (isPercent ? 2 : 0),
    );
  };

  return {
    format: (value) => numberFormat.format(value),
    parse,
    hasDecimals: maximumFractionDigits > 0,
  };
}

export { countDecimals, createNumberFormat, roundTo };
export type { NumberFormat };
