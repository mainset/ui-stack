import { generateEnvBasedWebpackConfig } from '@mainset/bundler-webpack';
import { runtimePathById } from '@mainset/cli/runtime';

export default generateEnvBasedWebpackConfig({
  resolve: {
    // Absolute imports from `src`, as in the products built on this library
    modules: [runtimePathById.src],
  },
  output: {
    // Relative: the build opens from any folder, or from disk (the routes are in the URL's hash)
    publicPath: process.env.PUBLIC_PATH ?? 'auto',
  },
});
