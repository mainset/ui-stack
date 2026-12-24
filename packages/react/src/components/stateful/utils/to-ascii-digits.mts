/** {text} with the digits of {locale} ("٢٣", "२३") written as `0-9` */
function toAsciiDigits(text: string, locale: string | undefined) {
  const digits = [
    ...new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210),
  ].reverse();

  return [...text]
    .map((character) => {
      const digit = digits.indexOf(character);
      return digit === -1 ? character : String(digit);
    })
    .join('');
}

export { toAsciiDigits };
