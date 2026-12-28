import { createContext, destroyContext, onMessageInContext, runInContext, setupVM } from '@any-listen/react-native-quickjs'
import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { createVmConetxt, destroyContext as destroyExtensionContext, setupVmContext } from '@/modules/extension/service/vm'

import { runExtensionServiceSmoke } from './extensionServiceSmoke'

interface Check {
  name: string
  passed: boolean
  detail: string
}

const sleep = async (milliseconds: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds)
  })

export default function App() {
  const [checks, setChecks] = useState<Check[]>([])
  const [status, setStatus] = useState('Starting QuickJS runtime...')

  useEffect(() => {
    let active = true
    let failed = false
    const report = (name: string, passed: boolean, detail = '') => {
      if (!passed) failed = true
      console.log(`[QuickJS smoke] ${passed ? 'PASS' : 'FAIL'} ${name}: ${detail}`)
      if (active) {
        setChecks((current) => [...current, { name, passed, detail }])
      }
    }

    const run = async () => {
      let firstId: string | undefined
      let secondId: string | undefined
      let functionContextId: string | undefined
      let messageSubscription: { remove: () => void } | undefined
      try {
        await setupVM({
          context: {
            codeGeneration: { strings: false },
            feature: { timer: true, console: true, utils: true },
          },
        })
        firstId = await createContext()
        secondId = await createContext()
        functionContextId = await createContext({
          codeGeneration: { strings: true },
        })

        await runInContext(firstId, 'globalThis.secret = 17')
        const isolated = await runInContext(secondId, 'typeof globalThis.secret')
        report('Isolated contexts', isolated === 'undefined', String(isolated))

        const evalError = await runInContext(firstId, "try { eval('1 + 1'); 'no error' } catch (error) { error.name }")
        report('Dynamic code policy', evalError === 'EvalError', String(evalError))

        const functionError = await runInContext(
          firstId,
          "try { Function('return 42')(); 'no error' } catch (error) { error.name }"
        )
        report('Function blocked by policy', functionError === 'EvalError', String(functionError))

        const functionResult = await runInContext(functionContextId, "Function('return 42')()")
        report('Function allowed by override', functionResult === 42, String(functionResult))

        await runInContext(firstId, 'globalThis.timerFired = false; setTimeout(() => { timerFired = true }, 20)')
        await sleep(100)
        const timerFired = await runInContext(firstId, 'timerFired')
        report('setTimeout', timerFired === true, String(timerFired))

        await runInContext(firstId, 'globalThis.promiseFired = false; Promise.resolve().then(() => { promiseFired = true })')
        await sleep(100)
        const promiseFired = await runInContext(firstId, 'promiseFired')
        report('Promise jobs', promiseFired === true, String(promiseFired))

        const aesResult = await runInContext(
          firstId,
          `(() => {
            const encrypted = ctxUtils.aes_encrypt(
              'CBC_128_PKCS7Padding', 'hello quickjs', '0123456789abcdef', 'abcdef0123456789'
            );
            const decrypted = ctxUtils.aes_decrypt(
              'CBC_128_PKCS7Padding', ctxUtils.b642buf(encrypted),
              '0123456789abcdef', 'abcdef0123456789', 'utf-8'
            );
            return encrypted + ':' + decrypted;
          })()`
        )
        report('AES-CBC Node.js vector', aesResult === 'et8hSPIi4uk346xk2FuNqQ==:hello quickjs', String(aesResult))

        const messageResult = new Promise<string>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('message timeout')), 3000)
          messageSubscription = onMessageInContext((id, message) => {
            if (id === firstId) {
              clearTimeout(timeout)
              resolve(message)
            }
          })
        })
        await runInContext(firstId, "postMessage('bridge-ok')")
        const message = await messageResult
        report('JS to RN message', message === 'bridge-ok', message)

        const extension = { id: 'quickjs-device-smoke' } as AnyListen.Extension.Extension
        const extensionContext = await createVmConetxt(extension, '')
        try {
          let errorMessage = ''
          try {
            await setupVmContext(extensionContext)
          } catch (error) {
            errorMessage = error instanceof Error ? error.message : String(error)
          }
          report('Empty extension preload rejected', errorMessage === 'Extension preload script is empty', errorMessage)
        } finally {
          await destroyExtensionContext(extensionContext)
        }
        const recreatedContext = await createVmConetxt(extension, '')
        await destroyExtensionContext(recreatedContext)
        report('Extension context cleanup', true)
        if (active) {
          setStatus('Running extension service checks...')
          await runExtensionServiceSmoke(report, () => !active)
        }
        if (active) setStatus(failed ? 'Checks failed' : 'All checks passed')
      } catch (error) {
        report('Runtime initialization', false, String(error))
        if (active) setStatus('Runtime checks failed')
      } finally {
        messageSubscription?.remove()
        if (firstId) await destroyContext(firstId).catch(() => undefined)
        if (secondId) await destroyContext(secondId).catch(() => undefined)
        if (functionContextId) await destroyContext(functionContextId).catch(() => undefined)
      }
    }

    run().catch((error: unknown) => {
      report('Unexpected runtime failure', false, String(error))
      if (active) setStatus('Runtime checks failed')
    })
    return () => {
      active = false
    }
  }, [])

  const passedCount = checks.filter((check) => check.passed).length

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>ANDROID RUNTIME</Text>
        <Text style={styles.title}>QuickJS checks</Text>
        <Text style={styles.status}>{status}</Text>
      </View>
      <View style={styles.summary}>
        <Text style={styles.summaryValue}>
          {passedCount}/{checks.length}
        </Text>
        <Text style={styles.summaryLabel}>passed</Text>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {checks.map((check, index) => (
          <View key={`${check.name}-${index}`} style={styles.row}>
            <Text style={[styles.mark, check.passed ? styles.pass : styles.fail]}>{check.passed ? 'PASS' : 'FAIL'}</Text>
            <View style={styles.copy}>
              <Text style={styles.name}>{check.name}</Text>
              {check.detail ? <Text style={styles.detail}>{check.detail}</Text> : null}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f4f6f2' },
  header: {
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 24,
    backgroundColor: '#163b35',
  },
  eyebrow: {
    color: '#b5d5c9',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
  },
  title: { color: '#ffffff', fontSize: 30, fontWeight: '700', marginTop: 8 },
  status: { color: '#d3e2dd', fontSize: 15, marginTop: 8 },
  summary: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    padding: 24,
    borderBottomWidth: 1,
    borderColor: '#dce3dd',
  },
  summaryValue: { color: '#163b35', fontSize: 28, fontWeight: '700' },
  summaryLabel: { color: '#65736c', fontSize: 14 },
  list: { paddingHorizontal: 24, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderColor: '#dce3dd',
  },
  mark: { width: 44, fontSize: 11, fontWeight: '800', paddingTop: 3 },
  pass: { color: '#18734d' },
  fail: { color: '#b0362c' },
  copy: { flex: 1, gap: 4 },
  name: { color: '#182b26', fontSize: 16, fontWeight: '600' },
  detail: { color: '#65736c', fontSize: 13 },
})
