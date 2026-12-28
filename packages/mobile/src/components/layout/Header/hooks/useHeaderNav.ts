import { useEffect, useState } from 'react'
import { Animated, BackHandler } from 'react-native'

import { useHeaderNavExpanded } from '@/viewModules/page/reactive'

import { closeHeaderNav } from '../actions'
import { NAV_COLLAPSE_DURATION, NAV_COLLAPSE_EASING, NAV_EXPAND_DURATION, NAV_EXPAND_EASING } from '../components/navConfig'

/**
 * Header 导航展开状态与过渡动画的唯一管理入口：
 * - 订阅全局展开状态
 * - 驱动搜索栏与导航栏共享的进度动画
 * - 处理 Header 隐藏时收起、硬件返回键收起
 */
export const useHeaderNav = (headerVisible: boolean) => {
  const expanded = useHeaderNavExpanded()
  const [progress] = useState(() => new Animated.Value(expanded ? 1 : 0))
  const [expandedMounted, setExpandedMounted] = useState(expanded)

  // 展开时立即挂载展开内容，收起时保留挂载直到收起动画结束
  if (expanded && !expandedMounted) setExpandedMounted(true)

  useEffect(() => {
    if (!headerVisible) closeHeaderNav()
  }, [headerVisible])

  useEffect(() => {
    if (!expandedMounted) return
    const animation = Animated.timing(progress, {
      toValue: expanded ? 1 : 0,
      duration: expanded ? NAV_EXPAND_DURATION : NAV_COLLAPSE_DURATION,
      easing: expanded ? NAV_EXPAND_EASING : NAV_COLLAPSE_EASING,
      useNativeDriver: true,
    })
    animation.start(({ finished }) => {
      if (finished && !expanded) setExpandedMounted(false)
    })
    return () => {
      animation.stop()
    }
  }, [expanded, expandedMounted, progress])

  useEffect(() => {
    if (!expanded) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeHeaderNav()
      return true
    })
    return () => {
      subscription.remove()
    }
  }, [expanded])

  return { expanded, progress, expandedMounted }
}
