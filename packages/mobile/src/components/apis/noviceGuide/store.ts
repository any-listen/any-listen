import { STORE_NAMES } from '@any-listen/common/constants'

import { getData, LOCAL_STORE_KEYS, removeData, setData } from '@/shared/storage'

import { NOVICE_GUIDE_TYPES, type NoviceGuideType } from './shared'

const GUIDE_STORAGE_KEYS: Record<NoviceGuideType, string> = {
  myList: LOCAL_STORE_KEYS.noviceGuideMyList,
  playerBar: LOCAL_STORE_KEYS.noviceGuidePlayerBar,
}

const shownCache = new Map<NoviceGuideType, boolean>()
const loadingTasks = new Map<NoviceGuideType, Promise<boolean>>()

const guideSession: {
  active: NoviceGuideType | null
  wait: Promise<void> | null
  resolveWait: (() => void) | null
} = {
  active: null,
  wait: null,
  resolveWait: null,
}

const getStorageKey = (type: NoviceGuideType) => `${STORE_NAMES.DATA}/${GUIDE_STORAGE_KEYS[type]}`

const hasShownGuide = async (type: NoviceGuideType): Promise<boolean> => {
  const cached = shownCache.get(type)
  if (cached != null) return cached
  let task = loadingTasks.get(type)
  if (!task) {
    task = getData<boolean>(getStorageKey(type))
      .catch(() => false)
      .then((value) => {
        const shown = value === true
        shownCache.set(type, shown)
        loadingTasks.delete(type)
        return shown
      })
    loadingTasks.set(type, task)
  }
  return task
}

const hasActiveGuide = () => guideSession.active != null
const waitForActiveGuide = async () => {
  const wait = guideSession.wait
  if (wait) await wait
}

const startActiveGuide = (type: NoviceGuideType) => {
  guideSession.active = type
  guideSession.wait = new Promise<void>((resolve) => {
    guideSession.resolveWait = resolve
  })
}

const endActiveGuide = (type: NoviceGuideType) => {
  if (guideSession.active !== type) return
  guideSession.active = null
  const resolveWait = guideSession.resolveWait
  guideSession.wait = null
  guideSession.resolveWait = null
  resolveWait?.()
}

const markShownGuide = (type: NoviceGuideType) => {
  shownCache.set(type, true)
  loadingTasks.delete(type)
  void setData(getStorageKey(type), true)
}

/**
 * 尝试开始展示新手引导，若已引导过或等待后已引导则返回 false
 */
export const requestStartNoviceGuide = async (type: NoviceGuideType): Promise<boolean> => {
  for (;;) {
    if (hasActiveGuide()) {
      await waitForActiveGuide()
      continue
    }
    if (await hasShownGuide(type)) return false
    if (hasActiveGuide()) continue
    startActiveGuide(type)
    return true
  }
}

/**
 * 结束新手引导展示并标记为已引导
 */
export const finishNoviceGuide = (type: NoviceGuideType) => {
  endActiveGuide(type)
  markShownGuide(type)
}

/**
 * 重置新手引导标记
 */
export const resetNoviceGuide = async () => {
  await Promise.all(
    NOVICE_GUIDE_TYPES.map(async (type) => {
      shownCache.set(type, false)
      loadingTasks.delete(type)
      await removeData(getStorageKey(type))
    })
  )
}
