const minor = ['@types/node', 'typescript', 'electron', 'electron-debug']
const newest = ['oxfmt']
const patch = []
const ignore = ['@types/ws', '@swc/html']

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
