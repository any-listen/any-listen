import WebEvent, { type EventType } from '@/shared/lib/Event'

class Event extends WebEvent {
  emitEvent<K extends keyof EventMethods>(eventName: K, ...args: unknown[]) {
    this.emit(eventName, ...args)
  }

  headerVisible(visible: boolean) {
    this.emitEvent('headerVisible', visible)
  }

  playbarVisible(visible: boolean) {
    this.emitEvent('playbarVisible', visible)
  }

  playbarPlaylistOpen(open: boolean) {
    this.emitEvent('playbarPlaylistOpen', open)
  }

  headerBoxShadowOpacity(opacity: number) {
    this.emitEvent('headerBoxShadowOpacity', opacity)
  }

  headerNavExpanded(expanded: boolean) {
    this.emitEvent('headerNavExpanded', expanded)
  }

  inputOutsidePress(pageX: number, pageY: number) {
    this.emitEvent('inputOutsidePress', pageX, pageY)
  }

  librarySelectedListIdChanged(id: string) {
    this.emitEvent('librarySelectedListIdChanged', id)
  }

  libraryMyListDrawerOpen(open: boolean) {
    this.emitEvent('libraryMyListDrawerOpen', open)
  }

  modalCountChanged(count: number) {
    this.emitEvent('modalCountChanged', count)
  }

  scrollListTo(listId: string, source: AnyListen.Player.SourceType, musicId: string) {
    this.emitEvent('scrollListTo', listId, source, musicId)
  }
}

type EventMethods = Omit<Event, keyof WebEvent | 'emitEvent'>

export const pageEvent = new Event() as EventType<Event>
