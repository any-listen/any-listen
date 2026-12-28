export type LogType = 'app' | 'extension'

export const logTypeTabs: LogType[] = ['app', 'extension']

export interface ExtensionLogItem {
  id: string
  name: string
}
