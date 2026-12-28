import { navigationRef } from './ref'
import { LIBRARY_SCREEN, NAV_ROUTE_ENTRIES, type NavRoute, type RootStackParamList } from './screenNames'
import type { screens } from './screens'

type ScreenName = Extract<keyof typeof screens, string>

type NavigateArguments<T extends ScreenName> = undefined extends RootStackParamList[T]
  ? [name: T, params?: RootStackParamList[T]]
  : [name: T, params: RootStackParamList[T]]

type NavRouteGroup = [NavRoute, Array<keyof RootStackParamList>]

const findNavRouteGroup = (route: string): NavRouteGroup | undefined => {
  return NAV_ROUTE_ENTRIES.find(([group, routes]) => group === route || routes.includes(route))
}

const getCurrentStackNames = (): string[] => {
  const state = navigationRef.getRootState()
  if (!state) return []
  return state.routes.map((route) => route.name)
}

const isSameStack = (current: readonly string[], target: readonly string[]): boolean => {
  if (current.length !== target.length) return false
  return current.every((name, index) => name === target[index])
}

// 清理栈中与当前导航分组相连的导航，保留分组之前的栈
const getBaseStack = (currentNames: readonly string[]): string[] => {
  for (let index = currentNames.length - 1; index >= 0; index -= 1) {
    const group = findNavRouteGroup(currentNames[index])
    if (!group) continue
    const groupIndex = currentNames.lastIndexOf(group[0])
    return currentNames.slice(0, Math.max(groupIndex, 1))
  }
  return [LIBRARY_SCREEN]
}

const buildTargetStack = (baseStack: readonly string[], targetGroup: NavRoute, name: ScreenName): string[] => {
  const stack = [...baseStack]
  if (targetGroup !== LIBRARY_SCREEN) stack.push(targetGroup)
  if (name !== targetGroup && name !== LIBRARY_SCREEN) stack.push(name)
  return stack
}

const navigateDirectly = (name: ScreenName, params: object | undefined): void => {
  if (params === undefined) {
    navigationRef.navigate(name)
  } else {
    navigationRef.navigate(name, params)
  }
}

export const navigate = <T extends ScreenName>(...args: NavigateArguments<T>): void => {
  if (!navigationRef.isReady()) return

  const [name, params] = args as [T, RootStackParamList[T]?]
  const targetGroup = findNavRouteGroup(name)?.[0]
  if (!targetGroup) {
    navigateDirectly(name, params)
    return
  }

  const currentNames = getCurrentStackNames()
  const targetStack = buildTargetStack(getBaseStack(currentNames), targetGroup, name)
  if (isSameStack(currentNames, targetStack.slice(0, -1)) || isSameStack(currentNames, targetStack)) {
    navigateDirectly(name, params)
    return
  }

  navigationRef.resetRoot({
    index: targetStack.length - 1,
    routes: targetStack.map((routeName) =>
      routeName === name && params !== undefined ? { name: routeName, params } : { name: routeName }
    ),
  })
}
