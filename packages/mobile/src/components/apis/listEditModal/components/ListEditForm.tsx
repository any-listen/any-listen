import { forwardRef } from 'react'

import type { ListEditFormHandle } from '../shared'
import GeneralListForm from './GeneralListForm'
import LocalListForm from './LocalListForm'
import OnlineListForm from './OnlineListForm'
import RemoteListForm from './remoteListForm/RemoteListForm'

export interface ListEditFormProps {
  listType: AnyListen.List.UserListType
  targetId?: string
  targetInfo: AnyListen.List.UserListInfo | null
}

const ListEditForm = forwardRef<ListEditFormHandle, ListEditFormProps>(({ listType, targetId, targetInfo }, ref) => {
  switch (listType) {
    case 'general':
      return <GeneralListForm ref={ref} targetId={targetId} item={targetInfo?.type === 'general' ? targetInfo : null} />
    case 'local':
      return <LocalListForm ref={ref} targetId={targetId} item={targetInfo?.type === 'local' ? targetInfo : null} />
    case 'remote':
      return <RemoteListForm ref={ref} targetId={targetId} item={targetInfo?.type === 'remote' ? targetInfo : null} />
    case 'online':
      return <OnlineListForm ref={ref} targetId={targetId} item={targetInfo?.type === 'online' ? targetInfo : null} />
  }
})

ListEditForm.displayName = 'ListEditForm'

export default ListEditForm
