/**
 * @format
 */
import { AppRegistry } from 'react-native'

import { name as appName } from './app.json'
// import App from './src/Main'
// import App from './src/test/Main'
import App from './src/index'

AppRegistry.registerComponent(appName, () => App)
