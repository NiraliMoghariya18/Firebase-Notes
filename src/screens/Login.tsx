import React, { useState } from 'react';
import {
  View,
  Text,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import auth, {
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
} from '@react-native-firebase/auth';
import CustomInput from '../components/CustomInput';
import { images } from '../utils/images';
import CustomButton from '../components/CustomButton';
import { rf, rh, rw } from '../utils/responsive';
import { colors } from '../utils/color';
import { strings } from '../utils/strings';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StackRootScreen } from '../types/navigationtype';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import firestore from '@react-native-firebase/firestore';
import messaging from '@react-native-firebase/messaging';

interface FormError {
  email?: string;
  password?: string;
}
const Login = () => {
  const navigation = useNavigation<StackNavigationProp<StackRootScreen>>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormError>({});

  const validate = () => {
    const newErrors: FormError = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // const handleLogin = async ({
  //   email,
  //   password,
  // }: {
  //   email: string;
  //   password: string;
  // }) => {
  //   if (!validate()) return;
  //   if (!email) {
  //     setErrors({ email: 'User not registered' });
  //     return;
  //   }
  //   if (!password) {
  //     setErrors({ password: 'Incorrect password' });
  //     return;
  //   }
  //   // const userId = auth().currentUser?.uid;
  //   const userName = auth().currentUser?.displayName;
  //   const token = await messaging().getToken();

  //   try {
  //     const userCredential = await auth().signInWithEmailAndPassword(
  //       email,
  //       password,
  //     );
  //     const user = userCredential.user;
  //     const userId = auth().currentUser?.uid;
  //     const userName = auth().currentUser?.displayName;

  //     await firestore().collection('Users').doc(user.uid).set({
  //       id: new Date().getTime(),
  //       email: user.email,
  //       password: password,
  //       fcmToken: token,
  //       userId: userId,
  //       userName: userName,
  //     });
  //   } catch (error: unknown) {
  //     if (error instanceof Error) {
  //       Alert.alert(error.message);
  //     }
  //   }
  // };

  const handleLogin = async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => {
    if (!validate()) return;

    try {
      const userCredential = await auth().signInWithEmailAndPassword(
        email,
        password,
      );

      const user = userCredential.user;

      const token = await messaging().getToken();

      await firestore()
        .collection('Users')
        .doc(user.uid)
        .set(
          {
            userId: user.uid,
            email: user.email,
            userName: user.displayName || '',
            fcmToken: token,
          },
          { merge: true },
        );

      console.log('Login Success & Token Updated');
    } catch (error: unknown) {
      if (error instanceof Error) {
        Alert.alert(error.message);
      }
    }
  };
  const signUp = () => {
    navigation.navigate('SignUp');
  };

  const onChangeEmail = (text: string) => {
    setEmail(text);
    if (errors.email) {
      setErrors(prev => ({ ...prev, email: '' }));
    }
  };
  const onChangePassword = (text: string) => {
    setPassword(text);
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: '' }));
    }
  };

  GoogleSignin.configure({
    webClientId:
      '338429143638-50aif99qpkrpq4p0d4l5m16l3g708b3e.apps.googleusercontent.com',
  });

  async function onGoogleButtonPress() {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    const signInResult = await GoogleSignin.signIn();
    let idToken = signInResult.data?.idToken;
    if (!idToken) {
      throw new Error('No ID token found');
    }

    const googleCredential = GoogleAuthProvider.credential(
      signInResult.data?.idToken,
    );

    return signInWithCredential(getAuth(), googleCredential);
  }

  return (
    <KeyboardAvoidingView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.textContainer}>
          <Image
            source={images.frontImage}
            style={styles.headerImage}
            resizeMode="contain"
          />
        </View>
        <View style={styles.subFormContainer}>
          <CustomInput
            placeholder="Write Your Email please"
            value={email}
            onChangeText={onChangeEmail}
            placeholderTextColor={colors.lightGray}
            style={[styles.inputStyle]}
            label={strings.email}
            error={errors.email}
          />

          <CustomInput
            placeholder="Write Your Password please"
            value={password}
            onChangeText={onChangePassword}
            placeholderTextColor={colors.lightGray}
            style={[styles.inputStyle]}
            label={strings.password}
            error={errors.password}
          />
          <CustomButton
            label={strings.login}
            onPress={() => handleLogin({ email, password })}
          />
          <View style={styles.imagesMainView}>
            <TouchableOpacity style={styles.imagesView}>
              <Image
                source={images.fb}
                resizeMode="contain"
                style={styles.image}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imagesView}
              onPress={() => onGoogleButtonPress()}
            >
              <Image
                source={images.google}
                resizeMode="contain"
                style={styles.image}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.imagesView}>
              <Image
                source={images.instagram}
                resizeMode="contain"
                style={styles.image}
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.lastLineText}>
            {strings.DoNotAccount}
            <Text style={styles.subText} onPress={signUp}>
              {' '}
              {strings.signUpHere}
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  headerImage: {
    width: rw(250),
    height: rh(300),
    alignSelf: 'center',
  },
  inputView: { marginVertical: rh(20) },
  inputLabel: { fontSize: rf(14), marginBottom: rh(5) },

  textContainer: {
    paddingTop: rh(50),
    justifyContent: 'center',
    paddingHorizontal: rw(28),
  },

  subFormContainer: {
    paddingHorizontal: rw(20),
    justifyContent: 'center',
    alignContent: 'center',
    paddingVertical: rh(3),
  },

  inputStyle: {
    borderRadius: rw(10),
    borderWidth: 1,
    borderColor: colors.blueGray,
    padding: rh(15),
  },
  loginView: {
    backgroundColor: colors.blue,
    borderRadius: rw(20),
    marginTop: rh(15),
  },
  loginText: {
    fontSize: rf(16),
    color: colors.white,
    textAlign: 'center',
    paddingVertical: rh(15),
  },
  lastLineText: {
    fontSize: rf(16),
    textAlign: 'center',
    marginTop: rh(32),
    marginBottom: rh(30),
  },
  subText: { color: colors.blue },
  imagesMainView: {
    marginHorizontal: rw(33),
    justifyContent: 'center',
    marginTop: rh(20),
    flexDirection: 'row',
    gap: rw(10),
  },
  imagesView: {
    borderWidth: 1,
    borderColor: colors.blue,
    paddingVertical: rh(11),
    paddingHorizontal: rw(15),
    borderRadius: rw(10),
  },
  image: { width: rw(20), height: 20 },
});

export default Login;
