import React, { ReactNode, useEffect, useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import {
  BottomTabNavigationProp,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { images } from '../utils/images';
import StackNavigation from './StackNavigation';
import { rh, rw } from '../utils/responsive';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import AddNotes from '../screens/AddNotes';
import PublicNotes from '../screens/PublicNotes';
import PrivateNotes from '../screens/PrivateNotes';
import { useNavigation } from '@react-navigation/native';
import { TabRootScreen } from '../types/navigationtype';
import { colors } from '../utils/color';
import messaging from '@react-native-firebase/messaging';
import { navigate } from '../services/navigationService';

const Tab = createBottomTabNavigator<TabRootScreen>();

interface CustomMiddleButtonProps {
  children?: ReactNode;
  onPress: () => void;
}
const CustomMiddleButton = ({ children, onPress }: CustomMiddleButtonProps) => (
  <TouchableOpacity style={[styles.middleButtonContainer]} onPress={onPress}>
    <View style={styles.middleButton}>{children}</View>
  </TouchableOpacity>
);

export default function BottomTabNavigation() {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const navigation = useNavigation<BottomTabNavigationProp<TabRootScreen>>();
  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<any | null>(null);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(userState => {
      setUser(userState);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const [initialRoute, setInitialRoute] =
    useState<keyof TabRootScreen>('PublicNotes');

  useEffect(() => {
    messaging().onNotificationOpenedApp((remoteMessage: any) => {
      console.log('remoteMessage.data :>> ', remoteMessage);
      if (remoteMessage?.data?.screen === 'AddNotes') {
        navigation.navigate(remoteMessage?.data?.screen, {
          remoteMessage,
          edit: true,
        });
      }
    });
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        console.log('remoteMessage========= :>> ', remoteMessage);
        const targetScreen = remoteMessage?.data?.screen as keyof TabRootScreen;

        if (
          targetScreen &&
          (targetScreen === 'PublicNotes' || targetScreen === 'AddNotes')
        ) {
          setInitialRoute(targetScreen);
          setInitialData({ remoteMessage, edit: true });

          // navigate(targetScreen, { remoteMessage });
        }
      });
  }, []);

  // useEffect(() => {
  //   messaging().onNotificationOpenedApp(remoteMessage => {
  //     const targetScreen = remoteMessage?.data?.screen as keyof TabRootScreen;

  //     if (
  //       targetScreen &&
  //       (targetScreen === 'PublicNotes' || targetScreen === 'AddNotes')
  //     ) {
  //       setInitialRoute(targetScreen);
  //     }
  //   });
  // }, []);

  // useEffect(() => {
  //   const unsubscribe =
  //   return unsubscribe;
  // }, []);

  const checkInitialNotification = async () => {
    try {
      const remoteMessage = await messaging().getInitialNotification();
      if (remoteMessage) {
        const screen = remoteMessage?.data?.screen;
        console.log('screen :>> ', screen);
        if (screen === 'AddNotes') {
          console.log('screen :>> ', screen === 'AddNotes');
          setTimeout(() => {
            setLoading(false);
            navigate('AddNotes', {
              article_id: remoteMessage?.data?.article_id,
            });
          }, 0);
        }
      }
    } catch (error) {
      console.error('Error fetching initial notification:', error);
    }
  };

  // useEffect(() => {
  //   checkInitialNotification();

  //   messaging().onNotificationOpenedApp(remoteMessage => {
  //     const screen = remoteMessage?.data?.screen;
  //     console.log('screen :>> ', remoteMessage?.data);
  //     if (screen === 'AddNotes') {
  //       setLoading(false);
  //       navigate('AddNotes', { article_id: remoteMessage?.data?.article_id });
  //     }
  //   });
  // }, []);

  if (loading) {
    return (
      <View style={styles.activityIndicator}>
        <ActivityIndicator size={'small'} color={colors.blue} />
      </View>
    );
  }
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName={initialRoute}
    >
      {user ? (
        <>
          <Tab.Screen
            name="PublicNotes"
            component={PublicNotes}
            options={{
              tabBarIcon: ({ focused, size }) => (
                <Image
                  source={images.public}
                  style={{ width: size, height: size }}
                  tintColor={focused ? colors.light_blue : undefined}
                  resizeMode="contain"
                />
              ),
            }}
          />

          <Tab.Screen
            name="AddNotes"
            component={AddNotes}
            options={{
              tabBarButton: props => (
                <CustomMiddleButton
                  {...props}
                  onPress={() => {
                    navigation.navigate('AddNotes', {
                      isEdit: false,
                      item: undefined,
                    });
                  }}
                >
                  <Image
                    source={images.add}
                    resizeMode="contain"
                    style={styles.addImage}
                  />
                </CustomMiddleButton>
              ),
            }}
            initialParams={initialData}
          />
          <Tab.Screen
            name="PrivateNotes"
            component={PrivateNotes}
            options={{
              tabBarIcon: ({ focused, size }) => (
                <Image
                  source={images.private}
                  style={styles.private}
                  tintColor={focused ? colors.light_blue : undefined}
                  resizeMode="contain"
                />
              ),
            }}
          />
        </>
      ) : (
        <>
          <Tab.Screen
            name="StackNavigation"
            component={StackNavigation}
            options={{ tabBarStyle: { display: 'none' } }}
          />
        </>
      )}
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  middleButtonContainer: {
    bottom: rh(30),
    justifyContent: 'center',
    alignItems: 'center',
  },
  middleButton: {
    width: rw(70),
    height: rw(70),
    borderRadius: 35,
    backgroundColor: 'lightblue',
    elevation: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityIndicator: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImage: { height: rh(30), width: rw(30) },
  private: { height: rh(25), width: rw(25) },
});
