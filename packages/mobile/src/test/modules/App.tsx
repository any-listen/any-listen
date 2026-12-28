import { useEffect, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import {
  handleRequestIgnoreBatteryOptimization,
  onScreenStateChange,
  onWindowSizeChange,
  requestIgnoreBatteryOptimization,
  requestNotificationPermission,
  screenkeepAwake,
  shareText,
} from '@/shared/nativeModules/app'

import { runAppChecks, runClearAppCacheTest } from './appTest'
import { runCryptoTests } from './cryptoTest'
import { runFileSystemChecks, runManagedFolderTest, runSelectFileTest } from './fileSystemTest'
import type { TestCheck } from './testTypes'
import { runUtilsChecks } from './utilsTest'

interface TestResult {
  module: string
  name: string
  passed: boolean
  detail: string
}

const formatResult = (value: unknown) => {
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

export default function App() {
  const [results, setResults] = useState<TestResult[]>([])
  const [running, setRunning] = useState(false)
  const [keepAwake, setKeepAwake] = useState(false)

  const report = (module: string, name: string, passed: boolean, detail: unknown) => {
    const result = { module, name, passed, detail: formatResult(detail) }
    console.log(`[Native module smoke] ${passed ? 'PASS' : 'FAIL'} ${module}.${name}: ${result.detail}`)
    setResults((current) => [result, ...current])
  }

  const check: TestCheck = async <T,>(module: string, name: string, operation: () => Promise<T>): Promise<T> => {
    try {
      const value = await operation()
      report(module, name, true, value)
      return value
    } catch (error) {
      report(module, name, false, error instanceof Error ? error.message : error)
      throw error
    }
  }

  const runIndependently = async (module: string, name: string, operation: () => Promise<unknown>) => {
    try {
      await check(module, name, operation)
    } catch {
      // Keep later API checks running after an individual failure.
    }
  }

  useEffect(() => {
    const removeScreenListener = onScreenStateChange((state) => report('app', 'screen state event', true, state))
    const removeWindowListener = onWindowSizeChange((size) => report('app', 'window size event', true, size))
    return () => {
      removeScreenListener()
      removeWindowListener()
    }
  }, [])

  const runCryptoChecks = async () => {
    const passed = await runCryptoTests()
    for (const name of passed) report('crypto', name, true, 'matches expected value')
  }

  const runAllChecks = async () => {
    setRunning(true)
    setResults([])
    try {
      for (const [module, run] of [
        [
          'app',
          async () => {
            await runAppChecks(runIndependently)
          },
        ],
        [
          'filesystem',
          async () => {
            await runFileSystemChecks(check, runIndependently)
          },
        ],
        [
          'utils',
          async () => {
            await runUtilsChecks(runIndependently)
          },
        ],
        ['crypto', runCryptoChecks],
      ] as const) {
        try {
          await run()
        } catch (error) {
          report(module, 'suite stopped', false, error instanceof Error ? error.message : error)
        }
      }
    } finally {
      setRunning(false)
    }
  }

  const runInteractive = async (name: string, operation: () => Promise<unknown>) => {
    try {
      await check('app', name, operation)
    } catch {
      // The failure is already recorded in the result list.
    }
  }

  const runFilesystemInteractive = async (operation: (testCheck: TestCheck) => Promise<void>) => {
    try {
      await operation(check)
    } catch {
      // The failure is already recorded in the result list.
    }
  }

  const passedCount = results.filter((result) => result.passed).length

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>
          NATIVE MODULES <Text style={styles.status}>{running ? 'Tests running...' : 'Ready'}</Text>
        </Text>
        <Text style={styles.title}>App / Filesystem / Utils</Text>
        <View style={styles.primaryActions}>
          <Pressable
            accessibilityRole="button"
            disabled={running}
            onPress={runAllChecks}
            style={[styles.runButton, running && styles.disabledButton]}
          >
            <Text style={styles.runButtonText}>{running ? 'Running...' : 'Run safe checks'}</Text>
          </Pressable>
        </View>
        <ScrollView style={styles.actionsContainer}>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                const next = !keepAwake
                await runInteractive('screen keep awake', async () => {
                  await screenkeepAwake(next)
                  setKeepAwake(next)
                  return next
                })
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>{keepAwake ? 'Keep awake on' : 'Keep awake off'}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                await runInteractive('notification permission flow', requestNotificationPermission)
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Notifications</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                await runInteractive('battery optimization settings', requestIgnoreBatteryOptimization)
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Battery settings</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                await runInteractive('open battery request', handleRequestIgnoreBatteryOptimization)
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Battery request</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                await runInteractive('share text', async () => {
                  await shareText('Share test', 'Native module smoke test', 'Sharing from the mobile native module smoke test.')
                  return 'Share sheet opened'
                })
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Share text</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                await runFilesystemInteractive(runSelectFileTest)
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Select file</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={async () => {
                await runFilesystemInteractive(runManagedFolderTest)
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Folder permission</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={running}
              onPress={() => {
                Alert.alert('Clear app cache?', 'This removes the app cache files.', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Clear cache',
                    style: 'destructive',
                    onPress: () => {
                      void runInteractive('clear app cache', runClearAppCacheTest)
                    },
                  },
                ])
              }}
              style={[styles.actionButton, styles.destructiveAction, running && styles.disabledButton]}
            >
              <Text style={[styles.actionButtonText, styles.destructiveActionText]}>Clear cache</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
      <View style={styles.summary}>
        <Text style={styles.summaryValue}>
          {passedCount}/{results.length}
        </Text>
        <Text style={styles.summaryLabel}>passed</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {results.map((result, index) => (
          <View key={`${result.module}-${result.name}-${index}`} style={styles.row}>
            <Text style={[styles.mark, result.passed ? styles.pass : styles.fail]}>{result.passed ? 'PASS' : 'FAIL'}</Text>
            <View style={styles.copy}>
              <Text style={styles.name}>
                {result.module}.{result.name}
              </Text>
              <Text selectable style={styles.detail}>
                {result.detail}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f4f6f2' },
  header: { gap: 6, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, backgroundColor: '#163b35' },
  eyebrow: { color: '#b5d5c9', fontSize: 12, fontWeight: '700' },
  title: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  status: { color: '#d3e2dd', fontSize: 14 },
  summary: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#dce3dd',
  },
  summaryValue: { color: '#163b35', fontSize: 24, fontWeight: '700' },
  summaryLabel: { color: '#65736c', fontSize: 14 },
  primaryActions: { flexDirection: 'row', gap: 8, marginTop: 2 },
  runButton: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 4,
    backgroundColor: '#f0f5f0',
  },
  runButtonText: { color: '#163b35', fontSize: 14, fontWeight: '700' },
  disabledButton: { opacity: 0.55 },
  actionsContainer: { marginTop: 6, flexGrow: 0, maxHeight: 150 },
  actions: {
    gap: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  actionButton: {
    paddingVertical: 4,
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  actionButtonText: { color: '#34443b', fontSize: 12, fontWeight: '600' },
  destructiveAction: { borderColor: '#d8a19a', backgroundColor: '#fff2ef' },
  destructiveActionText: { color: '#8b302a' },
  list: { paddingHorizontal: 20, paddingBottom: 28 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: '#dce3dd',
  },
  mark: { width: 38, fontSize: 11, fontWeight: '800', paddingTop: 3 },
  pass: { color: '#18734d' },
  fail: { color: '#b0362c' },
  copy: { flex: 1, gap: 4 },
  name: { color: '#182b26', fontSize: 14, fontWeight: '600' },
  detail: { color: '#65736c', fontSize: 12 },
})
