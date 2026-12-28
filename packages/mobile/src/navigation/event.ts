import _Event, { type EventType } from '@/shared/lib/Event'

import type { NavigationState } from './state'

export class Event extends _Event {
  emitEvent<K extends keyof EventMethods>(eventName: K, ...args: unknown[]) {
    this.emit(eventName, ...args)
  }

  /**
   * 路由聚焦
   */
  routeFocus(route: NavigationState['currentRoute']) {
    this.emitEvent('routeFocus', route)
  }
}

type EventMethods = Omit<Event, keyof _Event | 'emitEvent'>

export const navigationEvent = new Event() as EventType<Event>
