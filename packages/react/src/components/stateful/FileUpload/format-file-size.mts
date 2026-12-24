const UNITS = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'];

/** A file's size as its owner sees it in their file manager: "340 kB", "1.2 MB" (steps of 1000) */
function formatFileSize(bytes: number, locale: string | undefined) {
  let amount = bytes / 1000;
  let unitIndex = 0;
  // NOTE: what would be rounded to 1000 is one of the next unit already
  while (amount >= 999.5 && unitIndex < UNITS.length - 1) {
    amount /= 1000;
    unitIndex += 1;
  }

  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: UNITS[unitIndex],
    maximumFractionDigits: amount < 10 ? 1 : 0,
  }).format(amount);
}

export { formatFileSize };
