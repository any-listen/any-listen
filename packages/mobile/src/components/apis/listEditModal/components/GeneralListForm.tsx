import { forwardRef, memo, useCallback, useImperativeHandle, useState } from 'react'
import { View } from 'react-native'

import { createStyleHook } from '@/app/hooks'

import { saveUserList } from '../actions'
import { validateListName, type ListEditFormHandle } from '../shared'
import ListNameInput from './ListNameInput'

const initData: AnyListen.List.GeneralListInfo = {
  id: '',
  name: '',
  parentId: null,
  type: 'general',
  meta: {
    createTime: 0,
    updateTime: 0,
    desc: '',
    playCount: 0,
    posTime: 0,
    pic: '',
    songCount: 0,
  },
}

export interface GeneralListFormProps {
  item?: AnyListen.List.GeneralListInfo | null
  targetId?: AnyListen.List.ParentId
}

const GeneralListForm = memo(
  forwardRef<ListEditFormHandle, GeneralListFormProps>(({ item, targetId }, ref) => {
    const styles = useStyles()
    const [listInfo, setListInfo] = useState<AnyListen.List.GeneralListInfo>(() =>
      item ? { ...item, meta: { ...item.meta } } : { ...initData, id: targetId || '', meta: { ...initData.meta } }
    )

    const handleNameChange = useCallback((value: string) => {
      setListInfo((prev) => ({ ...prev, name: value }))
    }, [])

    const submit = useCallback(async () => {
      validateListName(listInfo.name)
      await saveUserList(listInfo, item, targetId)
    }, [item, listInfo, targetId])

    useImperativeHandle(ref, () => ({ submit }), [submit])

    return (
      <View style={styles.main}>
        <ListNameInput value={listInfo.name} onChange={handleNameChange} />
      </View>
    )
  })
)

GeneralListForm.displayName = 'GeneralListForm'

export default GeneralListForm

const useStyles = createStyleHook({
  main: {
    gap: 10,
  },
})
