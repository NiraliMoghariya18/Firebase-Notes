/**
 * @format
 */

import { Alert, AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import { navigate } from './src/services/navigationService';

// messaging().setBackgroundMessageHandler(async remoteMessage => {
//   const route = remoteMessage?.data?.screen;
//   console.log('route>>>>>>>>>>>>>> :>> ', route);
//   setTimeout(() => {
//     if (route) {
//       navigate(route);
//     }
//   }, 500);
//   navigate(route);
//   return Promise.resolve();
// });

AppRegistry.registerComponent(appName, () => App);
