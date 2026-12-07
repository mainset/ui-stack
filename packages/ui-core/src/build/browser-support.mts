/**
 * The browsers ui-core supports, as a browserslist query: the root `.browserslistrc` of ui-stack
 * (a test keeps the two equal). `buildStylesheet()` compiles for them by default.
 */
const UI_CORE_BROWSERSLIST: readonly string[] = [
  'chrome >= 88',
  'edge >= 88',
  'firefox >= 78',
  'safari >= 14.1',
  'ios_saf >= 14.5',
];

export { UI_CORE_BROWSERSLIST };
