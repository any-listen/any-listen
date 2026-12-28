import { forwardRef, memo, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import BottomSheet from '@/components/base/BottomSheet'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import InputItem from '@/components/material/form/InputItem'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useExtensionList } from '@/viewModules/extension/reactive'
import { extensionState } from '@/viewModules/extension/store/state'

export interface InputModalHandle {
  hide: () => void
}

export interface InputModalProps {
  options: AnyListen.IPCCommon.InputDialogOptions
  extId: string
  onConfirm: (value: string) => void
  onCancel: () => void
  onAfterLeave: () => void
}

const getExtensionName = (extId: string, extensionList: AnyListen.Extension.Extension[]) => {
  if (!extId) return ''
  const ext = extensionList.find((item) => item.id === extId) ?? extensionState.extensionList.find((item) => item.id === extId)
  if (ext) return extI18n.t(extId, ext.name)
  return ''
}

const InputModal = memo(
  forwardRef<InputModalHandle, InputModalProps>(({ options, extId, onConfirm, onCancel, onAfterLeave }, ref) => {
    const styles = useStyles()
    const t = useI18n()
    const extensionList = useExtensionList()
    const [visible, setVisible] = useState(true)
    const [value, setValue] = useState(() => options.value || '')
    const [errorMessage, setErrorMessage] = useState('')
    const validatingRef = useRef(false)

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

    const handleCancel = useCallback(() => {
      setVisible(false)
      onCancel()
    }, [onCancel])

    const handleVisibleChange = useCallback(
      (nextVisible: boolean) => {
        if (nextVisible) return
        handleCancel()
      },
      [handleCancel]
    )

    const handleConfirm = useCallback(async () => {
      if (validatingRef.current) return
      setErrorMessage('')
      const validateInput = options.validateInput
      if (validateInput) {
        validatingRef.current = true
        try {
          const error = await validateInput(value)
          if (error) {
            setErrorMessage(error)
            return
          }
        } catch (err) {
          setErrorMessage(err instanceof Error ? err.message : String(err))
          return
        } finally {
          validatingRef.current = false
        }
      }
      setVisible(false)
      onConfirm(value)
    }, [onConfirm, options.validateInput, value])

    return (
      <BottomSheet
        visible={visible}
        sourceTitle={extensionName}
        closeBtn={false}
        bgClose={false}
        onVisibleChange={handleVisibleChange}
        onAfterLeave={onAfterLeave}
        contentStyle={styles.content}
      >
        <View style={styles.main}>
          <InputItem
            autofocus
            desc={options.prompt}
            id={`input_${extId}`}
            name={options.title}
            value={value}
            placeholder={options.placeholder}
            password={options.password}
            onChangeText={setValue}
          />
          <Text style={styles.error} size={12} colorKey="--color-font-error">
            {errorMessage}
          </Text>
        </View>
        <View style={styles.footer}>
          <Button style={styles.button} onPress={handleCancel}>
            {t('btn_cancel')}
          </Button>
          <Button style={styles.button} onPress={handleConfirm}>
            {t('btn_confirm')}
          </Button>
        </View>
      </BottomSheet>
    )
  })
)

InputModal.displayName = 'InputModal'

export default InputModal

const useStyles = createStyleHook({
  content: {
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  main: {
    paddingTop: 26,
  },
  error: {
    minHeight: 24,
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  button: {
    minWidth: 70,
  },
})
