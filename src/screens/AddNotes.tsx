import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {
  ActivityIndicator,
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
import { useCallback, useState } from 'react';
import { colors } from '../utils/color';
import { rf, rh, rw } from '../utils/responsive';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TabRootScreen } from '../types/navigationtype';
import axios from 'axios';
import { access_token } from '../../firebaseconfig';
import moment from 'moment';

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
  createdAt?: string | null;
  updated_At?: string | null;
}

const AddNotes = () => {
  const navigation = useNavigation<BottomTabNavigationProp<TabRootScreen>>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isEnabled, setIsEnabled] = useState(false);
  const [errors, setErrors] = useState<Error>({});
  // const [loading, setLoading] = useState(false);
  const toggleSwitch = () => setIsEnabled(previousState => !previousState);
  const route = useRoute();
  const params = route.params as
    | { isEdit: boolean; item: Items; edit: boolean; remoteMessage: any }
    | undefined;
  const editItem = params?.item;
  const isEdit = params?.isEdit && params?.item?.id ? true : false;
  const message = params?.remoteMessage;
  const edit = params?.edit && message?.data?.notes_id ? true : false;

  const clearInput = () => {
    setTitle('');
    setDescription('');
    setIsEnabled(false);
    setErrors({});
  };
  // if (loading) {
  //   return (
  //     <View style={styles.activityIndicator}>
  //       <ActivityIndicator size={'small'} color={'pink'} />
  //     </View>
  //   );
  // }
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
    setDescription(data?.description || '');
    setTitle(data?.title || '');
  };
  useFocusEffect(
    useCallback(() => {
      if (isEdit && editItem?.id) {
        setTitle(editItem.title || '');
        setDescription(editItem.description || '');
        setIsEnabled(!!editItem.isEnabled);
        setErrors({});
        // setLoading(false);
      } else if (edit && message?.data?.notes_id) {
        updatedData();
        // setLoading(false);
      } else {
        setTitle('');
        setDescription('');
        setIsEnabled(false);
        setErrors({});
        // setLoading(false);
      }

      return () => {
        setTitle('');
        setDescription('');
        setIsEnabled(false);
        setErrors({});
      };
    }, [isEdit, editItem?.id, edit, message?.data?.notes_id]),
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
      id = editItem.id;
    } else if (edit && message?.data?.notes_id) {
      id = message.data.notes_id;
    }

    try {
      if (!userId) return console.log('User not logged in');
      if (isEdit && editItem) {
        await firestore()
          .collection('publicNotes')
          .doc(editItem.id)
          .update({
            ...noteData,
            updatedByUserId: userId,
            updated_At: moment().format(),
          });

        clearInput();
      } else if (edit && message?.notification) {
        await firestore()
          .collection('publicNotes')
          .doc(message?.data?.notes_id)
          .update({
            ...noteData,
            updatedByUserId: userId,
            updated_At: moment().format(),
          });
        clearInput();
      } else {
        const noteRef = firestore().collection('publicNotes').doc(id);

        await noteRef.set({
          ...noteData,
          id: id,
          createdByUserId: userId,
          createdAt: moment().format(),
          updatedByUserId: userId,
        });

        clearInput();
      }

      clearInput();
      if (!noteData.isEnabled) {
        sendToOthersOnly(id);
      }
      if (noteData.isEnabled === true) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'PrivateNotes' }],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'PublicNotes' }],
        });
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
  activityIndicator: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AddNotes;
