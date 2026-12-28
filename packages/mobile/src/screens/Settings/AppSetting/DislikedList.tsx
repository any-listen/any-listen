import { memo, useCallback, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { showNotify } from '@/components/apis/notify'
import BottomSheet from '@/components/base/BottomSheet'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import Textarea from '@/components/base/Textarea'
import TitleContent from '@/components/material/form/TitleContent'
import { useI18n } from '@/i18n'
import { overwirteInfo } from '@/viewModules/dislikeList/actions'
import { useDislikeListRuleCount } from '@/viewModules/dislikeList/reactive'
import { dislikeListState } from '@/viewModules/dislikeList/store/state'

const DislikedList = memo(() => {
  const styles = useStyles()
  const t = useI18n()
  const count = useDislikeListRuleCount()
  const [visible, setVisible] = useState(false)
  const [rules, setRules] = useState('')

  const handleShow = useCallback(() => {
    setRules(dislikeListState.rules ? `${dislikeListState.rules}\n` : dislikeListState.rules)
    setVisible(true)
  }, [])

  const handleSave = useCallback(async () => {
    if (rules.trim() !== dislikeListState.rules.trim()) {
      try {
        await overwirteInfo(rules)
      } catch (error) {
        console.error(error)
        showNotify((error as Error).message)
      }
    }
    setVisible(false)
  }, [rules])

  const handleSavePress = useCallback(() => {
    void handleSave()
  }, [handleSave])

  return (
    <TitleContent name={t('settings.other.dislike_list')}>
      <View style={styles.content}>
        <Text size={13}>
          {t('settings.other.dislike_list_count')}
          {count}
        </Text>
        <View style={styles.actions}>
          <Button min onPress={handleShow}>
            {t('settings.other.dislike_list_manage')}
          </Button>
        </View>
      </View>
      <BottomSheet
        visible={visible}
        title={t('settings.other.dislike_list_title')}
        bgClose={false}
        maxHeightRatio={0.8}
        onVisibleChange={setVisible}
      >
        <View style={styles.modal}>
          <Textarea
            value={rules}
            onChangeText={setRules}
            placeholder={t('settings.other.dislike_list_input_tip')}
            style={styles.textarea}
          />
          <Text style={styles.tips} size={12} colorKey="--color-font-label">
            {t('settings.other.dislike_list_tips')}
          </Text>
          <View style={styles.modalFooter}>
            <Button onPress={handleSavePress}>{t('settings.other.dislike_list_save_btn')}</Button>
          </View>
        </View>
      </BottomSheet>
    </TitleContent>
  )
})

DislikedList.displayName = 'DislikedList'

export default DislikedList

const useStyles = createStyleHook({
  content: {
    gap: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  modal: {
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  textarea: {
    minHeight: 150,
  },
  tips: {
    lineHeight: 18,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
})
