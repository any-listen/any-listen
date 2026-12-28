const path = require('path')
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config')

const { withWorkers } = require('@ammarahmed/react-native-workers/metro')

const projectRoot = __dirname
const workspaceRoot = path.resolve(projectRoot, '../..')

const defaultConfig = getDefaultConfig(__dirname)
/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  projectRoot,

  watchFolders: [projectRoot, workspaceRoot],

  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },

  resolver: {
    assetExts: defaultConfig.resolver.assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...defaultConfig.resolver.sourceExts, 'svg'],

    platforms: ['android', 'native'],
    nodeModulesPaths: [path.resolve(projectRoot, 'node_modules'), path.resolve(workspaceRoot, 'node_modules')],
    resolveRequest(context, moduleName, platform) {
      if (moduleName === 'react' || moduleName === 'react-native' || moduleName.startsWith('react-native/')) {
        const appContext = { ...context, originModulePath: path.join(projectRoot, 'index.js') }
        return context.resolveRequest(appContext, moduleName, platform)
      }
      return context.resolveRequest(context, moduleName, platform)
    },
  },
}

module.exports = withWorkers(mergeConfig(defaultConfig, config))
