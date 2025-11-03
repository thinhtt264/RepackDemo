import path from 'node:path';
import fs from 'fs';
import {fileURLToPath} from 'node:url';
import * as Repack from '@callstack/repack';
import { getAssetExtensionsRegExp, ASSET_EXTENSIONS } from '@callstack/repack';
import {rspack} from '@rspack/core';
import {RsdoctorRspackPlugin} from '@rsdoctor/rspack-plugin';
import { ReanimatedPlugin } from '@callstack/repack-plugin-reanimated';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const reactNativePath = new URL('./node_modules/react-native', import.meta.url)
  .pathname;

const loadJSON = _path =>
  JSON.parse(fs.readFileSync(new URL(_path, import.meta.url), 'utf8'));
const appJson = loadJSON('./app.json');

/**
 * Rspack configuration enhanced with Re.Pack defaults for React Native.
 *
 * Learn about Rspack configuration: https://rspack.dev/config/
 * Learn about Re.Pack configuration: https://re-pack.dev/docs/guides/configuration
 */

export default env => {
  /**
   * env object from Re.Pack contains:
   * - mode: 'production' | 'development'
   * - platform: 'ios' | 'android'
   * - context: string (project root)
   * - entry: string (entry file path)
   * - bundleFilename, sourceMapFilename, assetsPath, minimize, reactNativePath
   * - devServer: object | undefined
   *
   * Re.Pack automatically converts --dev flag to mode:
   * - --dev false → mode: 'production'
   * - --dev true → mode: 'development'
   */
  const {mode = 'development', platform = 'ios', devServer} = env;
  // const isDev = mode === 'development';
  const isProd = mode === 'production';

  console.log('🚀 Building with config:', {
    mode,
    platform,
    devServer: !!devServer,
    minimize: isProd,
  });

  return Repack.defineRspackConfig({
    mode,
    context: __dirname,
    entry: {
      index: path.resolve(__dirname, './index.js'),
    },

    output: {
      clean: true,
      path: path.resolve(__dirname, 'build/generated', platform),
      filename: '[name].bundle',
      chunkFilename: '[name].chunk.bundle',
    },

    // Optimization settings
    optimization: {
      minimize: isProd,
      minimizer: isProd
        ? [
            // JavaScript minimizer using SWC
            new rspack.SwcJsMinimizerRspackPlugin({
              // Extract license comments to separate .LICENSE.txt files
              extractComments: {
                condition: /@preserve|@license|@cc_on|^\**!/i,
                banner: true, // Add banner pointing to license file
              },
              minimizerOptions: {
                minify: true,
                // Target modern JS for React Native (supports ES2015+)
                ecma: 2015,
                // Use module mode for better tree-shaking
                module: true,
                // Compression options
                compress: {
                  passes: 2, // Run compression twice for better results
                  drop_console: true, // Remove console.log in production
                  dead_code: true,
                  unused: true,
                  drop_debugger: true,
                  pure_funcs: ['console.info', 'console.debug', 'console.warn'],
                },
                // Mangle variable names for smaller bundle
                mangle: true,
                // Format options
                format: {
                  comments: false, // Remove all comments (except extracted ones)
                  ecma: 2015,
                },
              },
            }),
          ]
        : [],
      chunkIds: 'named',
      // Code splitting configuration
      splitChunks: {
        chunks: 'async',
        // cacheGroups: {
        //   vendor: {
        //     test: /[\\/]node_modules[\\/]/,
        //     name: 'vendor',
        //     priority: 10,
        //   },
        //   common: {
        //     minChunks: 2,
        //     priority: 5,
        //     reuseExistingChunk: true,
        //   },
        // },
      },
    },

    resolve: {
      ...Repack.getResolveOptions(),

      /**
       * Uncomment this to ensure all `react-native*` imports will resolve to the same React Native
       * dependency. You might need it when using workspaces/monorepos or unconventional project
       * structure. For simple/typical project you won't need it.
       */
      alias: {
        'react-native': reactNativePath,
        '@babel/runtime': path.join(__dirname, 'node_modules/@babel/runtime'),
      },
    },

    // Source maps - detailed in dev, lighter in prod
    devtool: 'source-map',

    module: {
      rules: [
        {
          test: /\.[cm]?[jt]sx?$/,
          type: 'javascript/auto',
          use: {
            loader: '@callstack/repack/babel-swc-loader',
            parallel: true,
            options: {},
          },
        },
        {
          test: /\.svg$/,
          use: [
            {
              loader: '@svgr/webpack',
              options: {
                native: true,
                // dimensions: false,
              },
            },
          ],
        },
        {
          test: getAssetExtensionsRegExp(
            ASSET_EXTENSIONS.filter((ext) => ext !== 'svg')
          ),
          use: {
            loader: '@callstack/repack/assets-loader',
          },
        },
      ],
    },

    plugins: [
      new Repack.RepackPlugin({
        context: __dirname,
        platform,
        // output: {
        //   auxiliaryAssetsPath: path.join('build/outputs', platform, 'remote'),
        // },
        extraChunks: [
          {
            include: appJson.localChunks,
            type: 'local',
          },
          {
            include: appJson.remoteChunks,
            type: 'remote',
            outputPath: path.join('build/outputs', platform, 'remote'),
          },
        ],
      }),
      new ReanimatedPlugin(),
      // new Repack.plugins.HermesBytecodePlugin({
      //   enabled: isProd,
      //   test: /\.bundle$/,
      //   exclude: /(index|main)\.bundle$/,
      // }),
      process.env.RSDOCTOR &&
        new RsdoctorRspackPlugin({
          // @TODO: Add banner support
        }),
    ],
  });
};
