// import { Worker } from '@ammarahmed/react-native-workers'
import {
  addEventListener,
  getState,
  getTimes,
  setCurrentTime,
  pause,
  stop,
  play,
  setMediaSession,
  setOptions,
  setResource,
  startService,
  type PlayerState,
} from '@any-listen/react-native-player'
import { useEffect, useState } from 'react'
import { Button, StyleSheet, Text, View } from 'react-native'

export const init = async () => {
  addEventListener('playerState', ({ state: s }) => {
    console.log('playerState', s)
  })
  addEventListener('playerAction', (action) => {
    console.log('playerAction', JSON.stringify(action))
    if (action.action === 'play') play()
    else if (action.action === 'pause') pause()
    else if (action.action === 'seek') setCurrentTime(action.position)
    else if (action.action === 'stop') stop()
    else if (action.action === 'next') console.log('Next track')
    else if (action.action === 'previous') console.log('Previous track')
  })
}

export default function App() {
  const [state, setState] = useState<PlayerState>('none')
  const [position, setPosition] = useState(0)

  useEffect(() => {
    console.log('App mounted', addEventListener)
    getState().then(setState)
    const offState = addEventListener('playerState', ({ state: s }) => {
      console.log('playerState', s)
      setState(s)
    })
    const timer = setInterval(() => {
      getTimes().then((t) => {
        setPosition(t.position)
      })
    }, 500)
    return () => {
      offState()
      clearInterval(timer)
    }
  }, [])

  const load = async () => {
    console.log('Loading media...')
    await setOptions({
      handleAudioFocus: true,
      maxCacheSize: 100 * 1024 * 1024,
    })
    await startService()
    await setMediaSession({
      title: 'Demo',
      artist: 'Artist',
      artwork: 'http://imge.kugou.com/stdmusic/480/20260630/20260630202952972321.jpg',
    })
    await setResource('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3')
    await play()
  }

  return (
    <View style={styles.container}>
      <Text>
        {state} {Math.round(position / 1000)}s
      </Text>
      <Button title="Load" onPress={() => load()} />
      <Button title="Play" onPress={() => play()} />
      <Button title="Pause" onPress={() => pause()} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
