import React, { useEffect, useState } from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import BottomTabNavigation from './src/navigation/BottomTabNavigation';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { PermissionsAndroid, Platform } from 'react-native';

import {
  navigate,
  navigationRef,
  setReady,
} from './src/services/navigationService';
import { TabRootScreen } from './src/types/navigationtype';
const App = () => {
  useEffect(() => {
    const setupFCM = async () => {
      try {
        if (Platform.OS === 'android' && Platform.Version >= 33) {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
        }

        const authStatus = await messaging().requestPermission();

        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
          await messaging().registerDeviceForRemoteMessages();
          await messaging().subscribeToTopic('public_notes_topic');
        }
      } catch (error) {
        console.log('FCM ERROR:', error);
      }
    };

    setupFCM();

    const unsubscribe = messaging().onMessage(async (remoteMessage: any) => {
      try {
        const channelId = await notifee.createChannel({
          id: 'default',
          name: 'Default Channel',
          importance: AndroidImportance.HIGH,
        });

        await notifee.displayNotification({
          title:
            remoteMessage?.notification?.title ||
            remoteMessage?.data?.title ||
            'Notification',

          body:
            remoteMessage?.notification?.body ||
            remoteMessage?.data?.body ||
            '',

          android: {
            channelId,
            smallIcon: 'ic_launcher',
            pressAction: {
              id: 'default',
            },
          },
        });
      } catch (error) {
        console.log('NOTIFICATION ERROR:', error);
      }
    });

    const unsubscribeToken = messaging().onTokenRefresh(token => {
      console.log('Refreshed FCM Token:', token);
    });

    return () => {
      unsubscribe();
      unsubscribeToken();
    };
  }, []);

  const checkInitialNotification = async () => {
    try {
      const remoteMessage = await messaging().getInitialNotification();
      if (remoteMessage) {
        const screen = remoteMessage?.data?.screen;
        console.log('screen :>> ', screen);
        if (screen === 'AddNotes') {
          console.log('screen :>> ', screen === 'AddNotes');

          navigate('AddNotes', {
            article_id: remoteMessage?.data?.article_id,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching initial notification:', error);
    }
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        setReady(true);
      }}
    >
      <BottomTabNavigation />
    </NavigationContainer>
  );
};

export default App;

// import React, { useEffect } from 'react';
// import { View, Button, StyleSheet } from 'react-native';
// import crashlytics from '@react-native-firebase/crashlytics';

// export default function App() {
//   // useEffect(() => {
//   //   console.log('data :>> ');
//   //   // Log that the app has mounted to provide context in crash reports
//   //   crashlytics().log('App mounted');
//   // }, []);

//   useEffect(() => {
//     // crashlytics().setCrashlyticsCollectionEnabled(true);
//     crashlytics().log('App mounted');
//   }, []);

//   const handleSignIn = async (user: any) => {
//     // Attach user identifiers to help you track which users are experiencing issues
//     await Promise.all([
//       crashlytics().setUserId(user.id),
//       crashlytics().setAttributes({
//         role: 'premium_user',
//         email: user.email,
//       }),
//     ]);
//   };

//   const handleNonFatalError = () => {
//     try {
//       throw new Error('Network call failed');
//     } catch (error: any) {
//       console.log('error :>> ', error);
//       crashlytics().recordError(error);
//       crashlytics().log('Attempting to report non-fatal network error');
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <Button
//         title="1. Identify User"
//         onPress={() => handleSignIn({ id: '12345', email: 'user@example.com' })}
//       />
//       <Button title="2. Log Non-Fatal Error" onPress={handleNonFatalError} />
//       <Button
//         title="3. Force Native Crash"
//         onPress={() => crashlytics().crash()}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
// });

// import React, { useEffect } from 'react';
// import { Alert } from 'react-native';
// import messaging from '@react-native-firebase/messaging';
// import notifee from '@notifee/react-native';

// function App() {
//   useEffect(() => {
//     const setupFCM = async () => {
//       try {
//         // IMPORTANT FOR IOS
//         await messaging().registerDeviceForRemoteMessages();

//         // Request Permission
//         const authStatus = await messaging().requestPermission();

//         const enabled =
//           authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
//           authStatus === messaging.AuthorizationStatus.PROVISIONAL;

//         console.log('authStatus:', authStatus);

//         if (enabled) {
//           // APNS TOKEN
//           const apnsToken = await messaging().getAPNSToken();
//           console.log('APNS TOKEN:', apnsToken);

//           // FCM TOKEN
//           const fcmToken = await messaging().getToken();
//           console.log('FCM TOKEN:', fcmToken);
//         }
//       } catch (error) {
//         console.log('FCM ERROR:', error);
//       }
//     };

//     setupFCM();

//     // Foreground Listener
//     const unsubscribe = messaging().onMessage(async (remoteMessage: any) => {
//       console.log('remoteMessage :>> ', remoteMessage);
//       // Create a channel (required for Android)
//       const channelId = await notifee.createChannel({
//         id: 'default',
//         name: 'Default Channel',
//       });
//       console.log('channelId :>> ', channelId);

//       // Display a local notification
//       await notifee.displayNotification({
//         title: remoteMessage.notification.title,
//         body: remoteMessage.notification.body,
//         android: {
//           channelId,
//         },
//       });
//     });
//     const unsubscribeToken = messaging().onTokenRefresh(token => {
//       console.log('Refreshed FCM Token:', token);
//     });

//     return () => {
//       unsubscribe();
//       unsubscribeToken();
//     };
//   }, []);

//   return null;
// }

// export default App;

// import React, { useEffect } from 'react';
// import { PermissionsAndroid, Platform } from 'react-native';
// import messaging from '@react-native-firebase/messaging';
// import notifee, { AndroidImportance } from '@notifee/react-native';

// function App() {

//   return null;
// }

// export default App;
