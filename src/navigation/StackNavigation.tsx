import React, { useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SignUp from '../screens/SignUp';
import Login from '../screens/Login';
import { StackRootScreen } from '../types/navigationtype';
import { navigate } from '../services/navigationService';
import messaging from '@react-native-firebase/messaging';

const Stack = createStackNavigator<StackRootScreen>();

const StackNavigation = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <>
        <Stack.Screen name="SignUp" component={SignUp} />
        <Stack.Screen name="Login" component={Login} />
      </>
    </Stack.Navigator>
  );
};

export default StackNavigation;
