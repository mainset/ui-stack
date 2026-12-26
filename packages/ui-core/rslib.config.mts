import { generateWebPackageRslibConfig } from '@mainset/builder-rslib';

// NOTE: compiled for the oldest supported browsers: the root `.browserslistrc`
export default generateWebPackageRslibConfig(
  {
    output: {
      // NOTE: the OFL requires the licence to travel with the fonts, beside the emitted files
      copy: [
        { from: 'src/styles/fonts/OFL-*.txt', to: 'static/font/[name][ext]' },
      ],
    },
  },
  {
    exclude: [
      // NOTE: Sass partials ({_*.scss}) are inlined by the stylesheets that `@use` them,
      // so compiling them standalone would only ship orphan CSS files
      '**/_*.scss',
      // NOTE: an element's (and a block's) stylesheets are inlined by `styles/index.scss` and `normalize.scss`,
      // and no module imports them: compiled standalone they'd be orphan CSS files too
      'elements/**/*.scss',
      'blocks/**/*.scss',
      // NOTE: font files ship as the assets `fonts.scss` points at, not as modules of their own
      'styles/fonts/*',
    ],
  },
);
