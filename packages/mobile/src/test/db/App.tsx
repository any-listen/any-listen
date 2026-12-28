// import { Worker } from '@ammarahmed/react-native-workers'
import { ANDROID_DATABASE_PATH, DB, open } from '@op-engineering/op-sqlite'
import { useState } from 'react'
import { Button, StyleSheet, Text, View } from 'react-native'

export default function App() {
  const [state, setState] = useState('')

  const getDbPath = async () => {
    let db = open({
      name: 'myDb',
      location: ANDROID_DATABASE_PATH,
    })
    await db.execute('PRAGMA journal_mode = WAL;')
    console.log('Database initialized with WAL journal mode', db.getDbPath())
    setState(db.getDbPath())
  }

  return (
    <View style={styles.container}>
      <Text>Path: {state}</Text>
      <Button title="Get DB Path" onPress={getDbPath} />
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
