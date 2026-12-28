const { execSync } = require('node:child_process')
const path = require('node:path')

const rootPath = path.resolve(__dirname, '../../..')

/**
 * 获取 Git 提交信息，逻辑与 packages/desktop/build-config/vite.config.ts 保持一致
 * 仅在工作区干净时返回提交信息，CI 下工作区不干净或获取失败直接报错
 * @returns {{ commit_id: string, commit_date: string }}
 */
const getGitInfo = () => {
  const gitInfo = {
    commit_id: '',
    commit_date: '',
  }
  try {
    const isClean = !execSync('git status --porcelain', { cwd: rootPath }).toString().trim()
    if (isClean) {
      gitInfo.commit_id = execSync('git log -1 --pretty=format:"%H"', { cwd: rootPath }).toString().trim()
      gitInfo.commit_date = execSync('git log -1 --pretty=format:"%ad" --date=iso-strict', {
        cwd: rootPath,
      })
        .toString()
        .trim()
    } else if (process.env.IS_CI) {
      console.error('Working directory is not clean')
      console.log('Git status output:', execSync('git status --porcelain', { cwd: rootPath }).toString().trim())
      process.exit(1)
    }
  } catch (err) {
    if (process.env.IS_CI) {
      throw new Error('Getting git commit info failed.', { cause: err })
    }
  }
  return gitInfo
}

module.exports = getGitInfo
