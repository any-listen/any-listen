import { forwardRef, memo, useImperativeHandle, useMemo } from 'react'
import { View } from 'react-native'

import { useWindowSize } from '@/app/hooks'
import { useModalOpen } from '@/viewModules/page/reactive'
import { useColors } from '@/viewModules/theme/reactive'

import {
  DEFAULT_ANIMATION_DURATION,
  DEFAULT_BACKDROP_OPACITY,
  DEFAULT_MAX_WIDTH,
  DEFAULT_TRIGGER_THRESHOLD,
  DEFAULT_WIDTH_RATIO,
  FALLBACK_SCREEN_WIDTH,
} from './constants'
import { DrawerBackdrop } from './DrawerBackdrop'
import { DrawerPanel } from './DrawerPanel'
import { useDrawerController } from './hooks/useDrawerController'
import { useDrawerPanResponders } from './hooks/useDrawerPanResponders'
import { styles } from './styles'
import type { DrawerHandle, DrawerProps } from './types'

export type { DrawerHandle, DrawerProps, DrawerSide } from './types'

const Drawer = memo(
  forwardRef<DrawerHandle, DrawerProps>(
    (
      {
        side = 'left',
        width,
        triggerThreshold = DEFAULT_TRIGGER_THRESHOLD,
        edgeSwipeWidth,
        edgeSwipeEnabled = true,
        swipeToClose = true,
        closeOnBackdropPress = true,
        animationDuration = DEFAULT_ANIMATION_DURATION,
        backdropOpacity: maxBackdropOpacity = DEFAULT_BACKDROP_OPACITY,
        backgroundColor,
        drawerContent,
        children,
        onOpen,
        onClose,
        onOpenChange,
        onOpenStart,
        onCloseEnd,
      },
      ref
    ) => {
      const colors = useColors()
      const windowSize = useWindowSize()

      const screenWidth = windowSize.width || FALLBACK_SCREEN_WIDTH
      const panelWidth = useMemo(() => {
        if (width != null) return width
        return Math.min(Math.round(screenWidth * DEFAULT_WIDTH_RATIO), DEFAULT_MAX_WIDTH)
      }, [screenWidth, width])

      const {
        progress,
        visible,
        contentMounted,
        open,
        close,
        toggle,
        isOpen,
        canStartOpen,
        canStartClose,
        beginOpenDrag,
        updateOpenDrag,
        endOpenDrag,
        beginCloseDrag,
        updateCloseDrag,
        endCloseDrag,
      } = useDrawerController({
        side,
        panelWidth,
        triggerThreshold,
        animationDuration,
        onOpen,
        onClose,
        onOpenChange,
        onOpenStart,
        onCloseEnd,
      })

      const modalOpen = useModalOpen()
      const edgeSwipeActive = edgeSwipeEnabled && !modalOpen

      const { edgePanHandlers, panelPanHandlers } = useDrawerPanResponders({
        side,
        screenWidth,
        edgeSwipeWidth,
        edgeSwipeEnabled: edgeSwipeActive,
        canStartOpen,
        canStartClose,
        beginOpenDrag,
        updateOpenDrag,
        endOpenDrag,
        beginCloseDrag,
        updateCloseDrag,
        endCloseDrag,
      })

      useImperativeHandle(
        ref,
        () => ({
          open,
          close,
          toggle,
          isOpen,
        }),
        [close, isOpen, open, toggle]
      )

      const panelBackgroundColor = backgroundColor ?? colors['--color-content-background']

      return (
        <View style={styles.root} {...(edgeSwipeActive && !visible ? edgePanHandlers : null)}>
          {children}
          <DrawerBackdrop
            visible={visible}
            progress={progress}
            maxOpacity={maxBackdropOpacity}
            closeOnBackdropPress={closeOnBackdropPress}
            onPress={close}
          />
          <DrawerPanel
            side={side}
            visible={visible}
            width={panelWidth}
            backgroundColor={panelBackgroundColor}
            shadowColor={colors['--color-box-shadow']}
            progress={progress}
            mounted={contentMounted}
            panHandlers={swipeToClose && visible && !modalOpen ? panelPanHandlers : undefined}
          >
            {drawerContent}
          </DrawerPanel>
        </View>
      )
    }
  )
)

Drawer.displayName = 'Drawer'

export default Drawer
