import { forwardRef, memo, useCallback, useImperativeHandle, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import Text from '@/components/base/Text'
import CheckboxItem from '@/components/material/form/CheckboxItem'
import { useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useResourceList } from '@/viewModules/extension/reactive'

import { saveUserList } from '../actions'
import { isListNameValid, type ListEditFormHandle } from '../shared'
import FormItem from './FormItem'
import ListNameInput from './ListNameInput'

const initData: AnyListen.List.OnlineListInfo = {
  id: '',
  name: '',
  parentId: null,
  type: 'online',
  meta: {
    createTime: 0,
    updateTime: 0,
    desc: '',
    playCount: 0,
    posTime: 0,
    extensionId: '',
    source: '',
    syncId: '',
    autoSync: false,
    syncTime: 0,
    pic: '',
    songCount: 0,
    sourceType: 'songlist',
  },
}

export interface OnlineListFormProps {
  item?: AnyListen.List.OnlineListInfo | null
  targetId?: AnyListen.List.ParentId
}

const OnlineListForm = memo(
  forwardRef<ListEditFormHandle, OnlineListFormProps>(({ item, targetId }, ref) => {
    const styles = useStyles()
    const t = useI18n()
    const resourceList = useResourceList()
    const [listInfo, setListInfo] = useState<AnyListen.List.OnlineListInfo>(() =>
      item ? { ...item, meta: { ...item.meta } } : { ...initData, id: targetId || '', meta: { ...initData.meta } }
    )

    const sourceName = useMemo(() => {
      if (!listInfo.meta.source || !listInfo.meta.extensionId) return ''
      const ext = resourceList.resources.songlist?.find((e) => e.id === listInfo.meta.source)
      if (!ext) return listInfo.meta.source
      return extI18n.t(ext.extensionId, ext.name)
    }, [listInfo.meta.extensionId, listInfo.meta.source, resourceList.resources.songlist])

    const handleNameChange = useCallback((value: string) => {
      setListInfo((prev) => ({ ...prev, name: value }))
    }, [])

    const handleAutoSyncChange = useCallback((checked: boolean) => {
      setListInfo((prev) => ({ ...prev, meta: { ...prev.meta, autoSync: checked } }))
    }, [])

    const submit = useCallback(async () => {
      if (!isListNameValid(listInfo.name)) return
      await saveUserList({ ...listInfo, meta: { ...listInfo.meta } }, item, targetId)
    }, [item, listInfo, targetId])

    useImperativeHandle(ref, () => ({ submit }), [submit])

    return (
      <View style={styles.main}>
        <ListNameInput value={listInfo.name} onChange={handleNameChange} />
        <CheckboxItem
          name={t('edit_list_modal.online_list_form.auto_sync')}
          desc={t('edit_list_modal.online_list_form.auto_sync_tip')}
          checked={listInfo.meta.autoSync ?? false}
          onChange={handleAutoSyncChange}
        />
        <FormItem label={t('edit_list_modal.online_list_form.source_type')}>
          <Text size={14}>{t(`edit_list_modal.online_list_form.source_type_${listInfo.meta.sourceType}`)}</Text>
        </FormItem>
        <FormItem label={t('edit_list_modal.online_list_form.source')}>
          <Text size={14}>{sourceName}</Text>
        </FormItem>
        <FormItem label={t('edit_list_modal.online_list_form.sync_id')}>
          <Text style={styles.path} size={13} selectable>
            {listInfo.meta.syncId}
          </Text>
        </FormItem>
      </View>
    )
  })
)

OnlineListForm.displayName = 'OnlineListForm'

export default OnlineListForm

const useStyles = createStyleHook({
  main: {
    gap: 8,
  },
  path: {
    paddingRight: 8,
  },
})
