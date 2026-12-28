import { memo, useCallback, useMemo, useState } from 'react'

import BottomSheet from '@/components/base/BottomSheet'
import MusicComment from '@/components/common/MusicComment'
import { useI18n } from '@/i18n'

export interface MusicCommentModalProps {
  musicInfo: AnyListen.Music.MusicInfo
  onRefresh?: () => AnyListen.Music.MusicInfo | null
  onClose: () => void
}

const MusicCommentModal = memo(({ musicInfo, onRefresh, onClose }: MusicCommentModalProps) => {
  const t = useI18n()
  const [visible, setVisible] = useState(true)
  const [currentMusicInfo, setCurrentMusicInfo] = useState(musicInfo)
  const [refreshToken, setRefreshToken] = useState(0)

  const title = useMemo(() => t('music_comment.title', { name: currentMusicInfo.name }), [currentMusicInfo.name, t])

  const handleVisibleChange = useCallback((nextVisible: boolean) => {
    if (!nextVisible) setVisible(false)
  }, [])

  const handleRefresh = useCallback(() => {
    if (onRefresh) {
      const info = onRefresh()
      if (info && info !== currentMusicInfo) {
        setCurrentMusicInfo(info)
        return
      }
    }
    setRefreshToken((value) => value + 1)
  }, [currentMusicInfo, onRefresh])

  return (
    <BottomSheet
      visible={visible}
      title={title}
      scrollable={false}
      maxHeightRatio={0.85}
      onVisibleChange={handleVisibleChange}
      onAfterLeave={onClose}
    >
      <MusicComment musicInfo={currentMusicInfo} refreshToken={refreshToken} onRefresh={handleRefresh} />
    </BottomSheet>
  )
})

MusicCommentModal.displayName = 'MusicCommentModal'

export default MusicCommentModal
