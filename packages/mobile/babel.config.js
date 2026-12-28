const getGitInfo = require('./build-config/gitInfo.cjs')

const gitInfo = getGitInfo()
const GIT_INFO_CONSTANTS = new Map([
  ['__GIT_COMMIT__', gitInfo.commit_id],
  ['__GIT_COMMIT_DATE__', gitInfo.commit_date],
])

/**
 * 将构建时获取的 Git 提交信息内联为字符串常量
 * 工作区不干净或获取失败时注入空字符串，避免运行时报未定义错误
 */
const inlineGitInfoPlugin = ({ types: t }) => ({
  name: 'inline-git-info',
  visitor: {
    Identifier(path) {
      const value = GIT_INFO_CONSTANTS.get(path.node.name)
      if (value === undefined) return
      if (!path.isReferencedIdentifier()) return
      if (path.scope.hasBinding(path.node.name)) return
      path.replaceWith(t.stringLiteral(value))
    },
  },
})

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    inlineGitInfoPlugin,
    '@babel/plugin-transform-export-namespace-from',
    require.resolve('@ammarahmed/react-native-workers/plugin'),
    [
      'module-resolver',
      {
        alias: {
          '@': './src',
        },
        extensions: ['.ios.ts', '.android.ts', '.ts', '.tsx', '.ios.js', '.android.js', '.js', '.json'],
      },
    ],
  ],
}
