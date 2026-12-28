import { forwardRef, memo, useCallback, useImperativeHandle, useMemo, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'
import { i18n, useI18n } from '@/i18n'
import { extI18n } from '@/viewModules/extension/i18n'
import { useResourceList } from '@/viewModules/extension/reactive'

import { saveUserList } from '../../actions'
import { validateListName, type ListEditFormHandle } from '../../shared'
import ListNameInput from '../ListNameInput'
import ProviderForm from './ProviderForm'
import SourceSelect from './SourceSelect'

const initData: AnyListen.List.RemoteListInfo = {
  id: '',
  name: '',
  parentId: null,
  type: 'remote',
  meta: {
    createTime: 0,
    updateTime: 0,
    desc: '',
    playCount: 0,
    posTime: 0,
    extensionId: '',
    source: '',
    syncTime: 0,
    pic: '',
    songCount: 0,
  },
}

export interface RemoteListFormProps {
  item?: AnyListen.List.RemoteListInfo | null
  targetId?: AnyListen.List.ParentId
}

const RemoteListForm = memo(
  forwardRef<ListEditFormHandle, RemoteListFormProps>(({ item, targetId }, ref) => {
    const styles = useStyles()
    const t = useI18n()
    const { listProvider } = useResourceList()
    const [listInfo, setListInfo] = useState<AnyListen.List.RemoteListInfo>(() =>
      item ? { ...item, meta: { ...item.meta } } : { ...initData, id: targetId || '', meta: { ...initData.meta } }
    )

    const { extensionId, source } = listInfo.meta
    const provider = useMemo(() => {
      if (!extensionId || !source) return null
      return listProvider.find((p) => p.extensionId === extensionId && p.id === source) ?? null
    }, [extensionId, listProvider, source])

    const formItems = useMemo(() => {
      if (!provider) return []
      const extId = provider.extensionId
      return provider.form.map((s) => {
        if (s.type === 'lazzyParseMeta') {
          return {
            type: 'boolean',
            // 保持与列表创建时一致：未设置时默认不勾选
            default: false,
            name: t('edit_list_modal.lazzy_parse_meta'),
            description: t('edit_list_modal.lazzy_parse_meta_tip'),
            field: 'lazzyParseMeta',
          } satisfies AnyListen.Extension.FormValueItem
        }
        const formItem = s as AnyListen.Extension.FormValueItem
        const ss: AnyListen.Extension.FormValueItem = {
          ...formItem,
          name: extI18n.t(extId, formItem.name),
          description: extI18n.t(extId, formItem.description),
        }
        if (ss.type === 'selection') {
          ss.enumName = ss.enumName.map((n) => extI18n.t(extId, n))
        }
        return ss
      })
    }, [provider, t])

    const handleNameChange = useCallback((value: string) => {
      setListInfo((prev) => ({ ...prev, name: value }))
    }, [])

    const handleProviderChange = useCallback((nextProvider: AnyListen.Extension.ListProviderResource | null) => {
      setListInfo((prev) => ({
        ...prev,
        meta: {
          ...prev.meta,
          extensionId: nextProvider?.extensionId || '',
          source: nextProvider?.id || '',
        },
      }))
    }, [])

    const handleFieldChange = useCallback((field: string, value: unknown) => {
      setListInfo((prev) => ({
        ...prev,
        meta: {
          ...prev.meta,
          [field]: value,
        },
      }))
    }, [])

    const submit = useCallback(async () => {
      validateListName(listInfo.name)
      if (!listInfo.meta.extensionId) {
        throw new Error(i18n.t('edit_list_modal__form_err_source'))
      }
      await saveUserList({ ...listInfo, meta: { ...listInfo.meta } }, item, targetId)
    }, [item, listInfo, targetId])

    useImperativeHandle(ref, () => ({ submit }), [submit])

    return (
      <View style={styles.main}>
        <ListNameInput value={listInfo.name} onChange={handleNameChange} />
        <SourceSelect providers={listProvider} value={provider} disabled={!!item} onChange={handleProviderChange} />
        {provider ? <ProviderForm list={formItems} meta={listInfo.meta} onChange={handleFieldChange} /> : null}
      </View>
    )
  })
)

RemoteListForm.displayName = 'RemoteListForm'

export default RemoteListForm

const useStyles = createStyleHook({
  main: {
    gap: 8,
  },
})
