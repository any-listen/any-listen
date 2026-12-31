import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Image as RNImage, Platform, ScrollView, Text as RNText, View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { defaultHeaders } from '@/shared/request'
import { openUrl } from '@/shared/tools'
import { useColors, useFontFamily } from '@/viewModules/theme/reactive'

import { parseMarkdown, type BlockNode, type HeadingLevel, type InlineNode } from './parser'

const SAFE_URL_RXP = /^(?:https?:\/\/|mailto:)/i
const IMAGE_URL_RXP = /^(?:https?:\/\/|data:image\/)/i

interface RenderContext {
  styles: ReturnType<typeof useStyles>
  colors: ReturnType<typeof useColors>
  fontFamily: string | undefined
  italicFontFamily: string | undefined
  handleUrl: (url: string) => void
}

const getFontFamilyStyle = (fontFamily: string | undefined) => (fontFamily ? { fontFamily } : null)

const renderInline = (nodes: InlineNode[], ctx: RenderContext, keyPrefix: string): ReactNode[] =>
  nodes.map((node, index) => {
    const key = `${keyPrefix}i${index}`
    switch (node.type) {
      case 'text':
        return node.text
      case 'break':
        return '\n'
      case 'code':
        // 嵌套在 Text 内的纯文本节点不支持 padding/border/borderRadius 等视图样式，
        // 需要包一层 View 作为内联附件，视图样式才会生效
        return (
          <View
            key={key}
            style={[
              ctx.styles.inlineCode,
              {
                backgroundColor: ctx.colors['--color-primary-background'],
                borderColor: ctx.colors['--color-primary-background-hover'],
              },
            ]}
          >
            <RNText style={[ctx.styles.inlineCodeText, { color: ctx.colors['--color-font'] }]}>{node.text}</RNText>
          </View>
        )
      case 'strong':
        return (
          <RNText key={key} style={ctx.styles.strong}>
            {renderInline(node.children, ctx, `${key}_`)}
          </RNText>
        )
      case 'em':
        return (
          <RNText key={key} style={[ctx.styles.em, getFontFamilyStyle(ctx.italicFontFamily)]}>
            {renderInline(node.children, ctx, `${key}_`)}
          </RNText>
        )
      case 'del':
        return (
          <RNText key={key} style={ctx.styles.del}>
            {renderInline(node.children, ctx, `${key}_`)}
          </RNText>
        )
      case 'link':
        return (
          <RNText
            key={key}
            style={[ctx.styles.link, { color: ctx.colors['--color-primary'] }]}
            onPress={() => {
              ctx.handleUrl(node.url)
            }}
          >
            {renderInline(node.children, ctx, `${key}_`)}
          </RNText>
        )
      case 'image':
        return (
          <RNText
            key={key}
            style={[ctx.styles.link, { color: ctx.colors['--color-primary'] }]}
            onPress={() => {
              ctx.handleUrl(node.url)
            }}
          >
            {node.alt || node.url}
          </RNText>
        )
    }
    return null
  })

const getHeadingStyle = (level: HeadingLevel, styles: RenderContext['styles']) => {
  switch (level) {
    case 1:
      return styles.heading1
    case 2:
      return styles.heading2
    case 3:
      return styles.heading3
    case 4:
      return styles.heading4
    default:
      return styles.heading5
  }
}

interface MarkdownImageProps {
  url: string
  alt: string
  styles: RenderContext['styles']
  colors: RenderContext['colors']
  fontFamily: string | undefined
}

const MarkdownImage = memo(({ url, alt, styles, colors, fontFamily }: MarkdownImageProps) => {
  const [failed, setFailed] = useState(false)
  const [aspectRatio, setAspectRatio] = useState<number | null>(null)
  const resolvedUrl = IMAGE_URL_RXP.test(url) ? url : null

  useEffect(() => {
    if (!resolvedUrl) return
    let cancelled = false
    RNImage.getSize(
      resolvedUrl,
      (width, height) => {
        if (cancelled || !width || !height) return
        setAspectRatio(width / height)
      },
      () => {}
    )
    return () => {
      cancelled = true
    }
  }, [resolvedUrl])

  const handleOpen = useCallback(() => {
    if (!resolvedUrl) return
    void openUrl(resolvedUrl)
  }, [resolvedUrl])

  if (!resolvedUrl || failed) {
    return (
      <RNText
        style={[styles.imageFallback, getFontFamilyStyle(fontFamily), { color: colors['--color-primary'] }]}
        onPress={handleOpen}
      >
        {alt || url}
      </RNText>
    )
  }

  return (
    <RNImage
      source={{ uri: resolvedUrl, headers: defaultHeaders }}
      style={[styles.image, aspectRatio ? { aspectRatio } : styles.imageFallbackSize]}
      resizeMode="cover"
      accessibilityLabel={alt}
      onError={() => {
        setFailed(true)
      }}
    />
  )
})

MarkdownImage.displayName = 'MarkdownImage'

const renderBlocks = (blocks: BlockNode[], ctx: RenderContext, keyPrefix: string): ReactNode[] =>
  blocks.map((block, index) => {
    const key = `${keyPrefix}b${index}`
    switch (block.type) {
      case 'heading':
        return (
          <RNText
            key={key}
            style={[
              getHeadingStyle(block.level, ctx.styles),
              getFontFamilyStyle(ctx.fontFamily),
              { color: ctx.colors['--color-font'] },
            ]}
            selectable
          >
            {renderInline(block.children, ctx, `${key}_`)}
          </RNText>
        )
      case 'paragraph': {
        if (block.children.length === 1 && block.children[0].type === 'image') {
          const image = block.children[0]
          return (
            <MarkdownImage
              key={key}
              url={image.url}
              alt={image.alt}
              styles={ctx.styles}
              colors={ctx.colors}
              fontFamily={ctx.fontFamily}
            />
          )
        }
        return (
          <RNText
            key={key}
            style={[ctx.styles.paragraph, getFontFamilyStyle(ctx.fontFamily), { color: ctx.colors['--color-font'] }]}
            selectable
          >
            {renderInline(block.children, ctx, `${key}_`)}
          </RNText>
        )
      }
      case 'code':
        return (
          <View key={key} style={[ctx.styles.codeBlock, { backgroundColor: ctx.colors['--color-primary-dark-200-alpha-900'] }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <RNText style={[ctx.styles.codeBlockText, { color: ctx.colors['--color-font'] }]} selectable>
                {block.content}
              </RNText>
            </ScrollView>
          </View>
        )
      case 'blockquote':
        return (
          <View key={key} style={[ctx.styles.blockquote, { borderLeftColor: ctx.colors['--color-primary-background-hover'] }]}>
            {renderBlocks(block.children, ctx, `${key}_`)}
          </View>
        )
      case 'list':
        return (
          <View key={key} style={ctx.styles.list}>
            {block.items.map((itemBlocks, itemIndex) => (
              <View key={`${key}_l${itemIndex}`} style={ctx.styles.listItem}>
                <RNText
                  style={[ctx.styles.listMarker, getFontFamilyStyle(ctx.fontFamily), { color: ctx.colors['--color-font'] }]}
                >
                  {block.ordered ? `${block.start + itemIndex}.` : '•'}
                </RNText>
                <View style={ctx.styles.listItemContent}>{renderBlocks(itemBlocks, ctx, `${key}_l${itemIndex}_`)}</View>
              </View>
            ))}
          </View>
        )
      case 'hr':
        return <View key={key} style={[ctx.styles.hr, { backgroundColor: ctx.colors['--color-border'] }]} />
    }
    return null
  })

export interface MarkdownProps {
  content: string
}

const Markdown = memo(({ content }: MarkdownProps) => {
  const styles = useStyles()
  const colors = useColors()
  const fontFamily = useFontFamily()
  const italicFontFamily = useFontFamily(true)
  const blocks = useMemo(() => parseMarkdown(content), [content])

  const handleUrl = useCallback((url: string) => {
    if (!url || !SAFE_URL_RXP.test(url)) return
    void openUrl(url)
  }, [])

  const ctx = useMemo<RenderContext>(
    () => ({ styles, colors, fontFamily, italicFontFamily, handleUrl }),
    [colors, fontFamily, italicFontFamily, handleUrl, styles]
  )

  return <>{renderBlocks(blocks, ctx, 'm')}</>
})

Markdown.displayName = 'Markdown'

export default Markdown

const MONO_FONT = Platform.select({ android: 'monospace', ios: 'Menlo', default: 'monospace' })

const useStyles = createStyleHook({
  paragraph: {
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 21,
  },
  heading1: {
    marginTop: 10,
    marginBottom: 6,
    fontSize: 21,
    fontWeight: 'bold',
    lineHeight: 27,
  },
  heading2: {
    marginTop: 10,
    marginBottom: 6,
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 24,
  },
  heading3: {
    marginTop: 8,
    marginBottom: 4,
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 22,
  },
  heading4: {
    marginTop: 8,
    marginBottom: 4,
    fontSize: 15,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  heading5: {
    marginTop: 6,
    marginBottom: 4,
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 19,
  },
  inlineCode: {
    paddingHorizontal: 4,
    borderWidth: 0.5,
    borderRadius: 2,
    // 内联 View 作为文本附件时，其下边缘固定在文本基线上（芯片内文字会整体偏上），
    // 按自身高度百分比向下偏移，补偿基线下方的字体下延部与下边框，使文字基线与周围文字对齐
    transform: [{ translateY: '25%' }],
  },
  inlineCodeText: {
    fontSize: 12,
    lineHeight: 15,
    fontFamily: MONO_FONT,
  },
  strong: {
    fontWeight: 'bold',
  },
  em: {
    fontStyle: 'italic',
  },
  del: {
    textDecorationLine: 'line-through',
  },
  link: {
    textDecorationLine: 'underline',
  },
  codeBlock: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginVertical: 6,
    borderRadius: 6,
  },
  codeBlockText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: MONO_FONT,
  },
  blockquote: {
    paddingLeft: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
  },
  list: {
    marginBottom: 8,
    gap: 4,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  listMarker: {
    minWidth: 14,
    fontSize: 14,
    lineHeight: 21,
  },
  listItemContent: {
    flex: 1,
    minWidth: 0,
  },
  hr: {
    height: 1,
    marginVertical: 10,
  },
  image: {
    width: '100%',
    marginVertical: 4,
    borderRadius: 6,
  },
  imageFallbackSize: {
    aspectRatio: 16 / 9,
  },
  imageFallback: {
    marginBottom: 8,
    fontSize: 13,
    textDecorationLine: 'underline',
  },
})
