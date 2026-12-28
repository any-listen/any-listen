export const settingsViewTypes = ['app', 'extension', 'logs'] as const

export type SettingsViewType = (typeof settingsViewTypes)[number]

export const SETTINGS_CONTENT_GAP = 8
