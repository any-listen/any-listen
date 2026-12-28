import { createStyle } from '@/shared/tools'

export const styles = createStyle({
  root: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    zIndex: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  panelLeft: {
    left: 0,
  },
  panelRight: {
    right: 0,
  },
  content: {
    flex: 1,
  },
})
