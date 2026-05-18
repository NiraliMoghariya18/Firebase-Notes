import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {
  Alert,
  Image,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { strings } from '../utils/strings';
import { images } from '../utils/images';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { useCallback, useEffect, useState } from 'react';
import { colors } from '../utils/color';
import { rf, rh, rw } from '../utils/responsive';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TabRootScreen } from '../types/navigationtype';
import axios from 'axios';
import { access_token } from '../../firebaseconfig';

interface Error {
  title?: string;
  description?: string;
}

export interface Items {
  id: string;
  createdByName?: string;
  createdByUserId?: string;
  updatedByName?: string;
  updatedByUserId?: string;
  description?: string;
  title?: string;
  isEnabled?: boolean;
  createdAt?: {
    _seconds: number;
    _nanoseconds: number;
  } | null;
  updatedAt?: {
    _seconds: number;
    _nanoseconds: number;
  } | null;
}

const AddNotes = () => {
  const navigation = useNavigation<BottomTabNavigationProp<TabRootScreen>>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);
  const [errors, setErrors] = useState<Error>({});
  const toggleSwitch = () => setIsEnabled(previousState => !previousState);
  const route = useRoute();
  const params = route.params as
    | { isEdit: boolean; item: Items; edit: boolean; remoteMessage: any }
    | undefined;
  console.log('params :>> ', params);
  const editItem = params?.item;
  const isEdit = params?.isEdit && params?.item?.id ? true : false;
  console.log('params?.item?.id :>> ', params?.item?.id);
  // const remoteMessage = route?.params as any | undefined;
  const message = params?.remoteMessage;
  console.log('message :>> ', message);
  const edit = params?.edit && message?.data?.notes_id ? true : false;
  console.log('message?.data?.notes_id :>> ', message?.data?.notes_id);

  const clearInput = () => {
    setTitle('');
    setDescription('');
    setIsEnabled(false);
    setErrors({});
  };

  const validate = () => {
    const newErrors: Error = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const updatedData = async () => {
    const details = await firestore()
      .collection('publicNotes')
      .doc(message?.data?.notes_id)
      .get();
    const data = details.data();
    console.log('details :>> ', details);
    console.log('data :>> ', data);
    setDescription(data?.description || '');
    setTitle(data?.title || '');
  };

  useFocusEffect(
    useCallback(() => {
      if (isEdit && editItem) {
        setDescription(editItem?.description || '');
        setTitle(editItem?.title || '');
        setIsEnabled(!!editItem?.isEnabled);
        setErrors({});
      } else if (edit && message?.notification) {
        updatedData();
        // const data = firestore()
        //   .collection('publicNotes')
        //   .doc(message?.data?.notes_id)
        //   .get();

        // console.log('data :>> ', data);
        // setDescription(message.notification?.body || '');
        // setTitle(message.notification?.title || '');
      } else {
        clearInput();
      }
    }, [params?.isEdit, editItem?.id, edit, message?.notification]),
  );

  const sendToOthersOnly = async (id: string) => {
    try {
      const currentUserId = auth().currentUser?.uid;

      if (!currentUserId) return;

      const usersSnapshot = await firestore().collection('Users').get();

      const tokens = usersSnapshot.docs.reduce((acc: string[], doc) => {
        const data = doc.data();

        if (data.userId !== currentUserId && data.fcmToken) {
          acc.push(data.fcmToken);
        }

        return acc;
      }, []);

      const uniqueData = [...new Set(tokens)];

      const sendPromises = uniqueData.map(token => {
        return axios.post(
          'https://fcm.googleapis.com/v1/projects/fir-notes-e8c13/messages:send',
          {
            message: {
              notification: { title, body: description },
              data: {
                screen: 'AddNotes',
                article_id: '12345',
                notes_id: id,
              },
              token: token,
              android: {
                priority: 'high',
              },
              apns: {
                headers: {
                  'apns-priority': '10',
                  'apns-push-type': 'alert',
                  'apns-topic': 'de.myapp.app',
                },
                payload: {
                  aps: {
                    'content-available': 1,
                  },
                },
              },
            },
          },
          {
            headers: {
              Authorization: access_token.access_token,
            },
          },
        );
      });
      await Promise.all(sendPromises);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const saveNote = async (noteData: {
    title: string;
    description: string;
    isEnabled: boolean;
  }) => {
    if (!validate()) return;

    const userId = auth().currentUser?.uid;

    let id = new Date().getTime().toString(36);

    if (isEdit && editItem) {
      console.log('isEdit && editItem :>> ', isEdit && editItem);
      id = editItem.id;
    } else if (edit && message?.data?.notes_id) {
      console.log(
        'edit && message?.data?.notes_id :>> ',
        edit && message?.data?.notes_id,
      );
      id = message.data.notes_id;
    }

    try {
      if (!userId) return console.log('User not logged in');
      if (isEdit && editItem) {
        console.log(
          '======= :>> ',
          firestore().collection('publicNotes').doc().id,
        );
        await firestore()
          .collection('publicNotes')
          .doc(editItem.id)
          .update({
            ...noteData,
            updatedByUserId: userId,
            updated_At: new Date(),
          });
        // await firestore()
        //   .collection('publicNotes')
        //   .doc(docId)
        //   .update(
        //     {
        //       ...noteData,
        //       updatedByUserId: userId,
        //       updatedAt: new Date(),
        //     },
        //     { merge: true },
        //   );
        clearInput();
      } else if (edit && message?.notification) {
        console.log(
          'message?.data?.notes_id =-==============:>> ',
          message?.data?.notes_id,
        );
        console.log(
          '======= abc:>> ',
          firestore().collection('publicNotes').doc().id,
        );
        await firestore()
          .collection('publicNotes')
          .doc(message?.data?.notes_id)
          .update({
            ...noteData,
            updatedByUserId: userId,
            updated_At: new Date(),
          });
        clearInput();
      } else {
        const noteRef = firestore().collection('publicNotes').doc(id);

        await noteRef.set({
          ...noteData,
          id: id,
          createdByUserId: userId,
          createdAt: new Date(),
          updatedByUserId: userId,
          updated_At: new Date(),
        });
        // await firestore()
        //   .collection('publicNotes')
        //   .add({
        //     ...noteData,
        //     id: id,
        //     createdByUserId: userId,
        //     createdAt: new Date(),
        //     updatedByUserId: userId,
        //     updatedAt: new Date(),
        //   });
        clearInput();
      }

      clearInput();
      if (!noteData.isEnabled) {
        sendToOthersOnly(id);
      }
      if (noteData.isEnabled === true) {
        navigation.navigate('PrivateNotes');
      } else {
        navigation.navigate('PublicNotes');
      }
    } catch (error) {
      console.error('saveNote error:', error);
    }
  };

  const handleChangeTitle = (text: string) => {
    setTitle(text);
    if (errors.title) {
      setErrors(prev => ({ ...prev, title: '' }));
    }
  };

  const handleChangeDescription = (text: string) => {
    setDescription(text);
    if (errors.description) {
      setErrors(prev => ({ ...prev, description: '' }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerView}>
        <TouchableOpacity
          onPress={() => {
            clearInput();
            navigation.goBack();
          }}
        >
          <Image
            source={images.back}
            style={styles.back}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <Text style={styles.title}>{strings.createNotes}</Text>
      </View>

      <CustomInput
        placeholder="enter your title"
        placeholderTextColor={colors.lightGray}
        value={title}
        style={[styles.inputStyle]}
        onChangeText={handleChangeTitle}
        multiline={true}
        numberOfLines={2}
        error={errors.title}
      />
      <CustomInput
        value={description}
        placeholder="enter your description"
        placeholderTextColor={colors.lightGray}
        style={styles.inputStyle}
        onChangeText={handleChangeDescription}
        multiline={true}
        numberOfLines={5}
        error={errors.description}
      />
      <View style={styles.switchRow}>
        <Text style={styles.text}>{isEnabled ? 'Private' : 'Public'}</Text>
        <Switch
          trackColor={{ false: colors.lightGray, true: colors.blueGray }}
          thumbColor={isEnabled ? colors.blue : colors.yellow_white}
          ios_backgroundColor={colors.brown}
          onValueChange={toggleSwitch}
          value={isEnabled}
        />
      </View>

      <CustomButton
        label={strings.submit}
        onPress={() => saveNote({ title, description, isEnabled })}
        style={styles.submitView}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: rw(30),
  },
  headerView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: rh(20),
  },
  title: {
    fontSize: rf(20),
    fontWeight: '600',
    textAlign: 'center',
    flex: 1,
    marginRight: rw(20),
  },
  back: { width: rw(20), height: rh(20) },
  inputStyle: {
    borderWidth: 2,
    borderColor: colors.mediumDarkGray,
    paddingVertical: rh(14),
    paddingHorizontal: rw(15),
    borderRadius: rw(14),
  },
  submitView: {
    backgroundColor: colors.blue,
    borderRadius: 10,
    paddingHorizontal: rw(15),
    marginTop: rh(10),
    alignSelf: 'center',
  },
  submitText: { fontSize: rf(17), color: colors.white, fontWeight: 'bold' },
  text: {
    fontSize: rf(20),
    fontWeight: '500',
  },
  switchRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
  },
});

export default AddNotes;
