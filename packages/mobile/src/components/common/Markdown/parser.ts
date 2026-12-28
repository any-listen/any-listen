export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'break' }
  | { type: 'code'; text: string }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'em'; children: InlineNode[] }
  | { type: 'del'; children: InlineNode[] }
  | { type: 'link'; url: string; children: InlineNode[] }
  | { type: 'image'; url: string; alt: string }

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

export type BlockNode =
  | { type: 'heading'; level: HeadingLevel; children: InlineNode[] }
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'code'; lang?: string; content: string }
  | { type: 'blockquote'; children: BlockNode[] }
  | { type: 'list'; ordered: boolean; start: number; items: BlockNode[][] }
  | { type: 'hr' }

// eslint-disable-next-line no-misleading-character-class
const ZERO_WIDTH_RXP = /[\u200B\u200C\u200D\u200E\u200F\uFEFF]/g
const HEADING_RXP = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/
const HR_RXP = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/
const FENCE_RXP = /^ {0,3}(`{3,}|~{3,})\s*([\w-]*)\s*$/
const BLOCKQUOTE_RXP = /^ {0,3}>\s?(.*)$/
const UL_RXP = /^([ \t]*)([-*+])([ \t]+)(.*)$/
const OL_RXP = /^([ \t]*)(\d{1,9})[.)]([ \t]+)(.*)$/
const ESCAPE_RXP = /^[\\`*_{}[\]()#+\-.!~>]/

interface ListMarkerInfo {
  indent: number
  ordered: boolean
  start: number
  content: string
  contentIndent: number
}

const isBlank = (line: string) => !line.trim()

const getLeadingIndent = (line: string) => {
  const match = /^[ \t]*/.exec(line)
  return match ? match[0].length : 0
}

const matchListMarker = (line: string): ListMarkerInfo | null => {
  const ul = UL_RXP.exec(line)
  if (ul) {
    const indent = ul[1].length
    return {
      indent,
      ordered: false,
      start: 1,
      content: ul[4],
      contentIndent: indent + ul[2].length + ul[3].length,
    }
  }
  const ol = OL_RXP.exec(line)
  if (ol) {
    const indent = ol[1].length
    const start = Number.parseInt(ol[2], 10)
    return {
      indent,
      ordered: true,
      start: Number.isFinite(start) ? start : 1,
      content: ol[4],
      contentIndent: indent + ol[2].length + 1 + ol[3].length,
    }
  }
  return null
}

const isBlockStart = (line: string) => {
  return (
    FENCE_RXP.test(line) ||
    HEADING_RXP.test(line) ||
    HR_RXP.test(line) ||
    BLOCKQUOTE_RXP.test(line) ||
    matchListMarker(line) != null
  )
}

const dedentLines = (lines: string[], columns: number) =>
  lines.map((line) => {
    let remove = 0
    while (remove < columns && remove < line.length && (line[remove] === ' ' || line[remove] === '\t')) remove += 1
    return line.slice(remove)
  })

const parseInline = (text: string): InlineNode[] => {
  const nodes: InlineNode[] = []
  let index = 0
  let buffer = ''
  const flush = () => {
    if (!buffer) return
    nodes.push({ type: 'text', text: buffer })
    buffer = ''
  }

  while (index < text.length) {
    const char = text[index]
    if (char === '\\' && index + 1 < text.length && ESCAPE_RXP.test(text[index + 1])) {
      buffer += text[index + 1]
      index += 2
      continue
    }
    if (char === '`') {
      let runLength = 1
      while (text[index + runLength] === '`') runLength += 1
      const fence = '`'.repeat(runLength)
      const end = text.indexOf(fence, index + runLength)
      if (end >= 0) {
        flush()
        let code = text.slice(index + runLength, end)
        if (code.length >= 2 && code.startsWith(' ') && code.endsWith(' ') && code.trim()) code = code.slice(1, -1)
        nodes.push({ type: 'code', text: code })
        index = end + runLength
        continue
      }
    }
    if (char === '!' && text[index + 1] === '[') {
      const match = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/.exec(text.slice(index))
      if (match) {
        flush()
        nodes.push({ type: 'image', alt: match[1], url: match[2] })
        index += match[0].length
        continue
      }
    }
    if (char === '[') {
      const match = /^\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/.exec(text.slice(index))
      if (match) {
        flush()
        nodes.push({ type: 'link', url: match[2], children: parseInline(match[1]) })
        index += match[0].length
        continue
      }
    }
    if (char === '<') {
      const match = /^<((?:https?|mailto):[^>\s]+)>/.exec(text.slice(index))
      if (match) {
        flush()
        nodes.push({ type: 'link', url: match[1], children: [{ type: 'text', text: match[1] }] })
        index += match[0].length
        continue
      }
    }
    if ((char === '*' || char === '_') && text[index + 1] === char) {
      const marker = char + char
      const end = text.indexOf(marker, index + 2)
      if (end > index + 2) {
        flush()
        nodes.push({ type: 'strong', children: parseInline(text.slice(index + 2, end)) })
        index = end + 2
        continue
      }
    }
    if (char === '*' || char === '_') {
      const end = text.indexOf(char, index + 1)
      if (end > index + 1) {
        flush()
        nodes.push({ type: 'em', children: parseInline(text.slice(index + 1, end)) })
        index = end + 1
        continue
      }
    }
    if (char === '~' && text[index + 1] === '~') {
      const end = text.indexOf('~~', index + 2)
      if (end > index + 2) {
        flush()
        nodes.push({ type: 'del', children: parseInline(text.slice(index + 2, end)) })
        index = end + 2
        continue
      }
    }
    if (char === '\n') {
      flush()
      nodes.push({ type: 'break' })
      index += 1
      continue
    }
    buffer += char
    index += 1
  }

  flush()
  return nodes
}

const parseBlocks = (sourceLines: string[]): BlockNode[] => {
  const blocks: BlockNode[] = []
  let index = 0

  while (index < sourceLines.length) {
    const line = sourceLines[index]
    if (isBlank(line)) {
      index += 1
      continue
    }

    const fenceMatch = FENCE_RXP.exec(line)
    if (fenceMatch) {
      const fence = fenceMatch[1]
      const fenceChar = fence[0]
      const fenceLength = fence.length
      const closeRxp = new RegExp(`^ {0,3}${fenceChar === '`' ? '`' : '~'}{${fenceLength},}\\s*$`)
      const content: string[] = []
      index += 1
      while (index < sourceLines.length) {
        if (closeRxp.test(sourceLines[index])) {
          index += 1
          break
        }
        content.push(sourceLines[index])
        index += 1
      }
      blocks.push({ type: 'code', lang: fenceMatch[2] || undefined, content: content.join('\n') })
      continue
    }

    const headingMatch = HEADING_RXP.exec(line)
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length as HeadingLevel,
        children: parseInline(headingMatch[2]),
      })
      index += 1
      continue
    }

    if (HR_RXP.test(line)) {
      blocks.push({ type: 'hr' })
      index += 1
      continue
    }

    const quoteMatch = BLOCKQUOTE_RXP.exec(line)
    if (quoteMatch) {
      const quoteLines: string[] = []
      while (index < sourceLines.length) {
        const match = BLOCKQUOTE_RXP.exec(sourceLines[index])
        if (!match) break
        quoteLines.push(match[1])
        index += 1
      }
      blocks.push({ type: 'blockquote', children: parseBlocks(quoteLines) })
      continue
    }

    const firstMarker = matchListMarker(line)
    if (firstMarker) {
      const baseIndent = firstMarker.indent
      const ordered = firstMarker.ordered
      const start = firstMarker.start
      const items: BlockNode[][] = []
      let currentContentIndent = firstMarker.contentIndent
      let itemLines: string[] = [firstMarker.content]
      index += 1

      while (index < sourceLines.length) {
        const currentLine = sourceLines[index]
        if (isBlank(currentLine)) {
          let nextIndex = index + 1
          while (nextIndex < sourceLines.length && isBlank(sourceLines[nextIndex])) nextIndex += 1
          if (nextIndex >= sourceLines.length) {
            index = nextIndex
            break
          }
          const nextLine = sourceLines[nextIndex]
          const nextMarker = matchListMarker(nextLine)
          const nextIndent = getLeadingIndent(nextLine)
          if ((nextMarker?.ordered === ordered && nextMarker.indent === baseIndent) || nextIndent > baseIndent) {
            itemLines.push('')
            index = nextIndex
            continue
          }
          break
        }

        const marker = matchListMarker(currentLine)
        if (marker?.ordered === ordered && marker.indent === baseIndent) {
          items.push(parseBlocks(dedentLines(itemLines, currentContentIndent)))
          currentContentIndent = marker.contentIndent
          itemLines = [marker.content]
          index += 1
          continue
        }

        if (getLeadingIndent(currentLine) > baseIndent) {
          itemLines.push(currentLine)
          index += 1
          continue
        }
        break
      }

      items.push(parseBlocks(dedentLines(itemLines, currentContentIndent)))
      blocks.push({ type: 'list', ordered, start, items })
      continue
    }

    const paragraphLines = [line]
    index += 1
    while (index < sourceLines.length) {
      const nextLine = sourceLines[index]
      if (isBlank(nextLine) || isBlockStart(nextLine)) break
      paragraphLines.push(nextLine)
      index += 1
    }
    blocks.push({ type: 'paragraph', children: parseInline(paragraphLines.join('\n')) })
  }

  return blocks
}

export const parseMarkdown = (content: string): BlockNode[] => {
  if (!content) return []
  const lines = content.replace(ZERO_WIDTH_RXP, '').replace(/\r\n?/g, '\n').split('\n')
  return parseBlocks(lines)
}
