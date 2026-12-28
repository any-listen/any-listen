import { showPortal } from '@/components/base/Portal'

import ExtensionDetailModal from './App'
import type { ExtensionDetailSource } from './shared'

export const showExtensionDetailModal = (ext: ExtensionDetailSource) => {
  return showPortal((close) => <ExtensionDetailModal ext={ext} onClose={close} />)
}
