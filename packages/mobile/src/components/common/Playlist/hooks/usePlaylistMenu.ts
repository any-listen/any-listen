import { useCallback, useState } from 'react'

interface PlaylistMenuState {
  visible: boolean
  info: AnyListen.Player.PlayMusicInfo | null
}

const initialState: PlaylistMenuState = {
  visible: false,
  info: null,
}

export const usePlaylistMenu = () => {
  const [state, setState] = useState(initialState)

  const openMenu = useCallback((info: AnyListen.Player.PlayMusicInfo) => {
    setState({ visible: true, info })
  }, [])

  const handleVisibleChange = useCallback((visible: boolean) => {
    setState((prev) => (prev.visible === visible ? prev : { ...prev, visible }))
  }, [])

  return {
    menuVisible: state.visible,
    menuInfo: state.info,
    openMenu,
    handleVisibleChange,
  }
}
