const minor = [
  '@types/node',
  'typescript',
  'electron',
  'electron-debug',
  'jschardet',
  '@babel/core',
  '@babel/preset-env',
  '@babel/runtime',
  '@babel/plugin-transform-export-namespace-from',
]
const newest = ['oxfmt']
const patch = []
const ignore = ['@types/ws']

const cooldown = '8h'

module.exports = [
  {
    reject: [...ignore, ...newest, ...minor, ...patch],
    cooldown,
  },
  {
    target: 'newest',
    filter: newest,
    cooldown,
  },
  // {
  //   target: 'patch',
  //   filter: [],
  // },
  {
    target: 'minor',
    filter: minor,
    cooldown,
  },
]
