import { createNavigationContainerRef } from '@react-navigation/native'

type RootParamList = Record<string, object | undefined>

export const navigationRef = createNavigationContainerRef<RootParamList>()
