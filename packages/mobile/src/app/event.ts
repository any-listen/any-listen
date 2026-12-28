import _Event, { type EventType } from '@/shared/lib/Event'

import { appState } from './state'

export class Event extends _Event {
  emitEvent<K extends keyof EventMethods>(eventName: K, ...args: unknown[]) {
    this.emit(eventName, ...args)
  }

  /**
   * 初始化APP
   */
  inited() {
    appState.inited = true
    this.emitEvent('inited')
  }

  /**
   * 已更新的配置
   * @param keys 已更新配置的key
   * @param setting 已更新配置
   */
  updated_config(keys: Array<keyof AnyListen.AppSettingMobile>, setting: Partial<AnyListen.AppSettingMobile>) {
    this.emitEvent('updated_config', keys, setting)
  }

  /**
   * 第二例实例启动
   */
  second_instance(deeplink: string) {
    this.emitEvent('second_instance', deeplink)
  }

  active_change(active: boolean) {
    this.emitEvent('active_change', active)
  }

  focus() {
    this.emitEvent('focus')
  }

  blur() {
    this.emitEvent('blur')
  }

  system_theme_change(isDark: boolean) {
    this.emitEvent('system_theme_change', isDark)
  }

  locale_change(locale: AnyListen.Locale) {
    this.emitEvent('locale_change', locale)
  }

  font_size_change(fontSize: number) {
    this.emitEvent('font_size_change', fontSize)
  }

  view_ready() {
    this.emitEvent('view_ready')
  }

  bg_pic_updated(pic: string | null) {
    this.emitEvent('bg_pic_updated', pic)
  }
}

type EventMethods = Omit<Event, keyof _Event | 'emitEvent'>

export const appEvent = new Event() as EventType<Event>
