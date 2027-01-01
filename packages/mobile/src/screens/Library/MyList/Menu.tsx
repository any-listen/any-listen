import { LIST_IDS } from '@any-listen/common/constants'
import { memo, useCallback, useMemo } from 'react'

import { appState } from '@/app'
import Menu, { type MenuItem, type MenuList } from '@/components/base/Menu'
import { useI18n } from '@/i18n'
import { GENERAL_LIST_TYPES } from '@/shared/constants'
import { useFetchingListStatus } from '@/viewModules/musicLibrary/reactive'

import { runMyListMenuAction, type MyListMenuAction } from './action'

export interface MyListMenuProps {
  visible: boolean
  listInfo: AnyListen.List.MyListInfo | null
  onVisibleChange: (visible: boolean) => void
}

const MyListMenu = memo(({ visible, listInfo, onVisibleChange }: MyListMenuProps) => {
  const t = useI18n()
  const fetching = useFetchingListStatus(listInfo?.id ?? '')

  const menus = useMemo<MenuList<MyListMenuAction>>(() => {
    if (!listInfo) return []
    const isGeneral = GENERAL_LIST_TYPES.includes(listInfo.type)
    const disabledUpdate = fetching || (listInfo.type === 'local' && listInfo.meta.deviceId !== appState.machineId)
    const isBuiltin = listInfo.id === LIST_IDS.DEFAULT || listInfo.id === LIST_IDS.LOVE || listInfo.id === LIST_IDS.LAST_PLAYED
    const canEdit = !isBuiltin
    const canRemove = !isBuiltin
    const items: Array<MenuItem<MyListMenuAction> | null | false> = [
      !isGeneral && { action: 'update', disabled: disabledUpdate, label: t('user_list_menu__sync') },
      { action: 'create', label: t('user_list_menu__create') },
      { action: 'edit', disabled: !canEdit, label: t('user_list_menu__edit') },
      isGeneral && { action: 'local_file', disabled: fetching, label: t('user_list_menu__select_local_file') },
      isGeneral && { action: 'local_file_folder', disabled: fetching, label: t('user_list_menu__select_local_file_folder') },
      null,
      {
        action: 'remove',
        disabled: !canRemove || fetching,
        label: t('user_list_menu__remove'),
        colorKey: '--color-badge-tertiary',
      },
    ]
    return items.filter((item): item is MenuItem<MyListMenuAction> | null => item !== false)
  }, [listInfo, fetching, t])

  const handleClick = useCallback(
    (item: MenuItem<MyListMenuAction>) => {
      if (!listInfo) return
      runMyListMenuAction(item.action, listInfo)
    },
    [listInfo]
  )

  return (
    <Menu<MyListMenuAction>
      visible={visible}
      title={listInfo?.name}
      menus={menus}
      onClick={handleClick}
      onVisibleChange={onVisibleChange}
    />
  )
})

MyListMenu.displayName = 'MyListMenu'

export default MyListMenu
