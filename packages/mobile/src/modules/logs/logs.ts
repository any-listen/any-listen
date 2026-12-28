import { appendFile, mkdir, joinPath, existsFile, readLastLines as readLastLinesFS } from '@/shared/nativeModules/fileSystem'

const logcat = {
  path: '',
  // format(type: 'info' | 'error' | 'warn' | 'debug', message: string) {
  //   return `[${dateFormat(new Date())}] [${type.toUpperCase()}] ${message}\n`
  // },
  log(message: string) {
    void appendFile(this.path, `${message}\n`, 'utf-8')
  },
}
export const createSimpleLogcat = async (path: string, name: string) => {
  const instence = Object.create(logcat) as typeof logcat
  await mkdir(path)
  instence.path = joinPath(path, name)
  return (message: string) => {
    instence.log(message)
  }
}

export const readLastLines = async (filePath: string, lineCount = 100) => {
  if (!(await existsFile(filePath))) return ''
  return readLastLinesFS(filePath, lineCount)
}
