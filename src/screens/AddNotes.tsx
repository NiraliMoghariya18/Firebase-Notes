import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {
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

interface Error {
  title?: string;
  description?: string;
}
interface FirestoreTimestamp {
  _seconds: number;
  _nanoseconds: number;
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
  const params = route.params as { isEdit: boolean; item: Items } | undefined;
  const editItem = params?.item;
  const isEdit = params?.isEdit && params?.item?.id ? true : false;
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

  useFocusEffect(
    useCallback(() => {
      if (isEdit && editItem) {
        setDescription(editItem?.description || '');
        setTitle(editItem?.title || '');
        setIsEnabled(!!editItem?.isEnabled);
        setErrors({});
      } else {
        clearInput();
      }
    }, [params?.isEdit, editItem?.id]),
  );

  // const saveNote = async (noteData: {
  //   title: string;
  //   description: string;
  //   isEnabled: boolean;
  // }) => {
  //   if (!validate()) return;

  //   const userId = auth().currentUser?.uid;
  //   const userName = auth().currentUser?.displayName;

  //   try {
  //     if (noteData.isEnabled === true) {
  //       if (!userId) return console.log('User not logged in');

  //       if (isEdit && editItem) {
  //         await firestore()
  //           .collection('users')
  //           .doc(userId)
  //           .collection('privateNotes')
  //           .doc(editItem.id || editItem.key)
  //           .update({ ...noteData, updatedAt: new Date() });
  //       } else {
  //         await firestore()
  //           .collection('users')
  //           .doc(userId)
  //           .collection('privateNotes')
  //           .add({ ...noteData, createdAt: new Date() });
  //       }

  //       navigation.navigate('PrivateNotes');
  //     } else {
  //       if (isEdit && editItem) {
  //         await firestore()
  //           .collection('publicNotes')
  //           .doc(editItem.key || editItem.id)
  //           .update({
  //             ...noteData,
  //             updatedByUserId: userId,
  //             updatedByName: userName,
  //             updatedAt: new Date(),
  //           });
  //       } else {
  //         await firestore()
  //           .collection('publicNotes')
  //           .add({
  //             ...noteData,
  //             createdByUserId: userId,
  //             createdByName: userName,
  //             createdAt: new Date(),
  //             updatedByUserId: userId,
  //             updatedByName: userName,
  //             updatedAt: new Date(),
  //           });
  //       }

  //       clearInput();
  //       navigation.navigate('PublicNotes');
  //     }
  //   } catch (error) {
  //     console.error('saveNote error:', error);
  //   }
  // };

  const saveNote = async (noteData: {
    title: string;
    description: string;
    isEnabled: boolean;
  }) => {
    if (!validate()) return;

    const userId = auth().currentUser?.uid;
    const userName = auth().currentUser?.displayName;

    try {
      if (!userId) return console.log('User not logged in');

      if (isEdit && editItem) {
        await firestore()
          .collection('publicNotes')
          .doc(editItem.id)
          .update({
            ...noteData,
            updatedByUserId: userId,
            updatedByName: userName,
            updatedAt: new Date(),
          });
      } else {
        await firestore()
          .collection('publicNotes')
          .add({
            ...noteData,
            id: new Date().getTime().toString(36),
            createdByUserId: userId,
            createdByName: userName,
            createdAt: new Date(),
            updatedByUserId: userId,
            updatedByName: userName,
            updatedAt: new Date(),
          });
      }
      clearInput();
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
