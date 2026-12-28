const MAX_LOG_LINES = 500
const MAX_NEWLINES = MAX_LOG_LINES - 1

const countNewlines = (text: string) => {
  let count = 0
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) count++
  }
  return count
}

const trimToMaxLines = (message: string, newlineCount: number) => {
  let removeCount = newlineCount - MAX_NEWLINES
  if (removeCount <= 0) return message

  let index = -1
  while (removeCount > 0) {
    index = message.indexOf('\n', index + 1)
    if (index < 0) return message
    removeCount--
  }
  return message.slice(index + 1)
}

/** 维护单份日志内容，并在追加日志时以较少分配裁剪超出上限的行 */
export class LogBuffer {
  private message: string
  private newlineCount: number

  constructor(initial = '') {
    this.message = initial
    this.newlineCount = countNewlines(initial)
  }

  get value() {
    return this.message
  }

  set(message: string) {
    this.message = message
    this.newlineCount = countNewlines(message)
  }

  append(chunk: string) {
    if (!chunk) return this.message

    const needsSeparator = this.message.length > 0 && !this.message.endsWith('\n')
    const next = needsSeparator ? `${this.message}\n${chunk}` : `${this.message}${chunk}`
    const newlineCount = this.newlineCount + countNewlines(chunk) + (needsSeparator ? 1 : 0)
    const trimmed = trimToMaxLines(next, newlineCount)

    this.message = trimmed
    this.newlineCount = trimmed === next ? newlineCount : MAX_NEWLINES
    return this.message
  }
}
