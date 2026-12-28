import { forwardRef, memo, useCallback, useImperativeHandle, useState } from 'react'
import { View } from 'react-native'

import { appState } from '@/app'
import { createStyleHook } from '@/app/hooks'
import Button from '@/components/base/Button'
import Text from '@/components/base/Text'
import CheckboxItem from '@/components/material/form/CheckboxItem'
import { i18n, useI18n } from '@/i18n'

import { saveUserList, selectLocalFolder } from '../actions'
import { LOCAL_META_CHECKBOX_CONFIG, type LocalMetaFlag } from '../config'
import { validateListName, type ListEditFormHandle } from '../shared'
import FormItem from './FormItem'
import ListNameInput from './ListNameInput'

const initData: AnyListen.List.LocalListInfo = {
  id: '',
  name: '',
  parentId: null,
  type: 'local',
  meta: {
    deviceId: '',
    path: '',
    includeSubDir: false,
    lazzyParseMeta: false,
    createTime: 0,
    updateTime: 0,
    desc: '',
    playCount: 0,
    posTime: 0,
    pic: '',
    songCount: 0,
    syncTime: 0,
  },
}

export interface LocalListFormProps {
  item?: AnyListen.List.LocalListInfo | null
  targetId?: AnyListen.List.ParentId
}

interface LocalFlagCheckboxProps {
  field: LocalMetaFlag
  name: string
  desc: string
  checked: boolean
  onChange: (field: LocalMetaFlag, checked: boolean) => void
}

const LocalFlagCheckbox = memo(({ field, name, desc, checked, onChange }: LocalFlagCheckboxProps) => {
  const handleChange = useCallback(
    (nextChecked: boolean) => {
      onChange(field, nextChecked)
    },
    [field, onChange]
  )

  return <CheckboxItem name={name} desc={desc} checked={checked} onChange={handleChange} />
})

LocalFlagCheckbox.displayName = 'LocalFlagCheckbox'

const LocalListForm = memo(
  forwardRef<ListEditFormHandle, LocalListFormProps>(({ item, targetId }, ref) => {
    const styles = useStyles()
    const t = useI18n()
    const [listInfo, setListInfo] = useState<AnyListen.List.LocalListInfo>(() =>
      item
        ? { ...item, meta: { ...item.meta } }
        : { ...initData, id: targetId || '', meta: { ...initData.meta, deviceId: appState.machineId } }
    )
    const [updateDeviceId, setUpdateDeviceId] = useState(() => (item ? item.meta.deviceId === appState.machineId : true))

    const handleNameChange = useCallback((value: string) => {
      setListInfo((prev) => ({ ...prev, name: value }))
    }, [])

    const handleMetaFlagChange = useCallback((field: LocalMetaFlag, checked: boolean) => {
      setListInfo((prev) => {
        const meta = { ...prev.meta }
        meta[field] = checked
        return { ...prev, meta }
      })
    }, [])

    const handleUpdateDeviceIdChange = useCallback(
      (checked: boolean) => {
        setUpdateDeviceId(checked)
        if (!checked && item) {
          setListInfo((prev) => ({ ...prev, meta: { ...prev.meta, path: item.meta.path } }))
        }
      },
      [item]
    )

    const handleSelectPath = useCallback(() => {
      void selectLocalFolder().then((path) => {
        if (!path) return
        setListInfo((prev) => ({ ...prev, meta: { ...prev.meta, path } }))
      })
    }, [])

    const submit = useCallback(async () => {
      validateListName(listInfo.name)
      if (!listInfo.meta.path) {
        throw new Error(i18n.t('edit_list_modal.local_list_form.path_empty'))
      }
      const info = {
        ...listInfo,
        meta: item && updateDeviceId ? { ...listInfo.meta, deviceId: appState.machineId } : { ...listInfo.meta },
      }
      await saveUserList(info, item, targetId)
    }, [item, listInfo, targetId, updateDeviceId])

    useImperativeHandle(ref, () => ({ submit }), [submit])

    return (
      <View style={styles.main}>
        <ListNameInput value={listInfo.name} onChange={handleNameChange} />
        {appState.machineId === listInfo.meta.deviceId ? null : (
          <CheckboxItem
            name={t('edit_list_modal.local_list_form.path_update_device_id')}
            desc={t('edit_list_modal.local_list_form.path_device_diff')}
            checked={updateDeviceId}
            onChange={handleUpdateDeviceIdChange}
          />
        )}
        <FormItem
          right={
            <Button middle disabled={!updateDeviceId} onPress={handleSelectPath}>
              {t('edit_list_modal.local_list_form.path_edit')}
            </Button>
          }
        >
          <Text style={styles.path} size={13} selectable>
            {listInfo.meta.path}
          </Text>
        </FormItem>
        {LOCAL_META_CHECKBOX_CONFIG.map(({ field, nameKey, descKey }) => (
          <LocalFlagCheckbox
            key={field}
            field={field}
            name={t(nameKey)}
            desc={t(descKey)}
            checked={listInfo.meta[field] ?? false}
            onChange={handleMetaFlagChange}
          />
        ))}
      </View>
    )
  })
)

LocalListForm.displayName = 'LocalListForm'

export default LocalListForm

const useStyles = createStyleHook({
  main: {
    gap: 8,
  },
  path: {
    paddingRight: 8,
  },
})
