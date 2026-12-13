const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const projectRoot = __dirname
const monorepoRoot = path.resolve(projectRoot, '../..')

const config = getDefaultConfig(projectRoot)

config.watchFolders = [monorepoRoot]
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
]

const defaultResolveRequest = config.resolver.resolveRequest

const NATIVE_ONLY_MODULES = ['react-native-nitro-google-signin', 'react-native-nitro-modules']

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    if (NATIVE_ONLY_MODULES.some((m) => moduleName === m || moduleName.startsWith(m + '/'))) {
      return { type: 'empty' }
    }

    if (defaultResolveRequest) {
      return defaultResolveRequest(context, moduleName, platform)
    }

    return context.resolveRequest(context, moduleName, platform)
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform)
  }

  return context.resolveRequest(context, moduleName, platform)
}

module.exports = config
