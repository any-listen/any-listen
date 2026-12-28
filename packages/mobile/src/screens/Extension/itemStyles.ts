import { createStyleHook } from '@/app/hooks'
import { BORDER_RADIUS } from '@/shared/constants'

export const useItemStyles = createStyleHook({
  card: {
    gap: 12,
    padding: 12,
    borderRadius: BORDER_RADIUS,
  },
  disabled: {
    opacity: 0.6,
  },
  top: {
    flexDirection: 'row',
    gap: 10,
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    flexShrink: 1,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  footerRight: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  grants: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  version: {
    flexShrink: 1,
  },
  author: {
    flexShrink: 1,
  },
  errorRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  errorText: {
    flexShrink: 1,
  },
})
