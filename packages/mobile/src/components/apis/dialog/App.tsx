import { isUrl } from '@any-listen/common/common'
import { forwardRef, memo, useCallback, useImperativeHandle, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import { PADDING_HORIZONTAL, PADDING_VERTICAL } from '@/shared/constants'
import { openUrl } from '@/shared/tools'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionList } from '@/viewModules/extension/reactive'
import { extensionState } from '@/viewModules/extension/store/state'

export interface DialogHandle {
  hide: () => void
}

export interface DialogProps {
  extId?: string
  buttons: readonly AnyListen.IPCCommon.MessageButton[]
  title?: string
  message?: string
  select?: boolean
  onSelect: (index: number) => void
  onCancel: () => void
  onAfterLeave: () => void
}

const getExtensionName = (extId: string, extensionList: AnyListen.Extension.Extension[]) => {
  if (!extId) return ''
  const ext = extensionList.find((item) => item.id === extId) ?? extensionState.extensionList.find((item) => item.id === extId)
  if (ext) return extI18n.t(extId, ext.name)
  return extId.replace(/^internal\./, '')
}

const Dialog = memo(
  forwardRef<DialogHandle, DialogProps>(
    ({ extId = '', buttons, title, message, select = false, onSelect, onCancel, onAfterLeave }, ref) => {
      const styles = useStyles()
      const extensionList = useExtensionList()
      const [visible, setVisible] = useState(true)

      const extensionName = useMemo(() => getExtensionName(extId, extensionList), [extId, extensionList])

      useImperativeHandle(
        ref,
        () => ({
          hide() {
            setVisible(false)
          },
        }),
        []
      )

      const handleVisibleChange = useCallback(
        (nextVisible: boolean) => {
          if (nextVisible) return
          setVisible(false)
          onCancel()
        },
        [onCancel]
      )

      const handleSelect = useCallback(
        (btn: AnyListen.IPCCommon.MessageButton, index: number) => {
          if (btn.link && isUrl(btn.link)) void openUrl(btn.link)
          setVisible(false)
          onSelect(index)
        },
        [onSelect]
      )

      return (
        <BottomSheet
          visible={visible}
          sourceTitle={extensionName}
          title={title}
          closeBtn={false}
          bgClose={false}
          onVisibleChange={handleVisibleChange}
          onAfterLeave={onAfterLeave}
          contentStyle={styles.content}
        >
          <View style={[styles.main, !title && styles.mainNoHeader]}>
            {message ? (
              <Text style={styles.message} size={14} selectable={select}>
                {message}
              </Text>
            ) : null}
          </View>
          <View style={styles.footer}>
            {buttons.map((btn, index) => (
              <Button
                key={`${index}_${btn.text}`}
                style={styles.button}
                onPress={() => {
                  handleSelect(btn, index)
                }}
              >
                {btn.text}
              </Button>
            ))}
          </View>
        </BottomSheet>
      )
    }
  )
)

Dialog.displayName = 'Dialog'

export default Dialog

const useStyles = createStyleHook({
  content: {
    flexGrow: 1,
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingBottom: PADDING_VERTICAL,
  },
  main: {
    flexGrow: 1,
    gap: 6,
    minHeight: 40,
  },
  mainNoHeader: {
    paddingTop: 15,
  },
  message: {
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'flex-end',
    marginTop: 15,
  },
  button: {
    minWidth: 90,
  },
})
