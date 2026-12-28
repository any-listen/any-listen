import { clearBackgroundTimeout, setBackgroundTimeout } from '@/shared/nativeModules/utils'

export const parseMarkdown = async (content: string) => {
  if (!content) return ''
  // const { marked } = await import('marked')
  // try {
  //   // eslint-disable-next-line no-misleading-character-class
  //   return marked.parse(content.replace(/[\u200B\u200C\u200D\u200E\u200F\uFEFF]/g, ''), {
  //     breaks: true,
  //   }) as string
  // } catch (err) {
  //   console.error('Markdown parsing error:', err)
  //   return null
  // }
}

export const parseMarkdowns = async (contents: string[]) => {
  return Promise.all(contents.map(async (content) => parseMarkdown(content)))
}

const timers = new Map<string, string>()
export const runTimeout = (id: string, cb: () => void, delay?: number) => {
  const timer = setBackgroundTimeout(() => {
    timers.delete(id)
    cb()
  }, delay || 0)
  timers.set(id, timer)
}
export const stopTimeout = (id: string) => {
  const timer = timers.get(id)
  if (!timer) return
  clearBackgroundTimeout(timer)
  timers.delete(id)
}
