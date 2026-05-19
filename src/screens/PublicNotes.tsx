import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Button,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { rf, rh, rw } from '../utils/responsive';
import { images } from '../utils/images';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TabRootScreen } from '../types/navigationtype';
import { colors } from '../utils/color';
import { DataList } from '../types/screens';
import moment from 'moment';

interface Notes {
  createdAt: string;
  createdByUserId: string;
  description: string;
  id?: string;
  isEnabled: boolean;
  title: string;
  updatedAt: string;
  updatedByUserId: string;
  createdByName?: string;
  updatedByName?: string;
}

const PublicNotes = () => {
  const user = auth().currentUser;
  const navigation = useNavigation<BottomTabNavigationProp<TabRootScreen>>();
  const [dataList, setDataList] = useState<DataList[]>([]);
  type UserData = {
    [key: string]: string;
  };

  // useEffect(() => {
  //   const unsubscribe = firestore()
  //     .collection('publicNotes')
  //     .orderBy('createdAt', 'desc')
  //     .onSnapshot(async snapshot => {
  //       const notes = snapshot.docs
  //         .filter(doc => doc.data().isEnabled === false)
  //         .map(doc => ({ ...doc.data() }));

  //       const usersSnapshot = await firestore().collection('Users').get();

  //       const usersMap: UserData = {};

  //       usersSnapshot.forEach(userDoc => {
  //         usersMap[userDoc.id] = userDoc.data().userName;
  //       });
  //       const combinedData = notes.map((note: any) => {
  //         const creatorName = usersMap[note.createdByUserId];
  //         const updatedByName = usersMap[note.updatedByUserId];

  //         if (!creatorName) {
  //           console.log('Missing Name for ID:', note.createdByUserId);
  //         }

  //         return {
  //           ...note,
  //           createdByName: creatorName || 'Unknown User',
  //           updatedByName: updatedByName || 'Unknown User',
  //         };
  //       });

  //       setDataList(combinedData);
  //     });

  //   return unsubscribe;
  // }, []);

  useEffect(() => {
    const userId = auth().currentUser?.uid;
    if (!userId) return;

    const unsubscribeUsers = firestore()
      .collection('Users')
      .onSnapshot(
        usersSnapshot => {
          const usersMap: UserData = {};
          usersSnapshot.forEach(userDoc => {
            usersMap[userDoc.id] = userDoc.data().userName;
          });

          const unsubscribeNotes = firestore()
            .collection('publicNotes')
            .where('isEnabled', '==', false)
            .onSnapshot(
              notesSnapshot => {
                const list = notesSnapshot.docs.map(doc => ({
                  ...doc.data(),
                  id: doc.id,
                }));

                const sortedData = list.sort((a: DataList, b: DataList) => {
                  return moment(b.createdAt).diff(moment(a.createdAt));
                });

                const combinedData = sortedData.map((note: any) => {
                  const creatorName = usersMap[note.createdByUserId];
                  const updatedByName = usersMap[note.updatedByUserId];

                  return {
                    ...note,
                    createdByName: creatorName || 'Unknown User',
                    updatedByName: updatedByName || 'Unknown User',
                  };
                });

                setDataList(combinedData);
              },
              error => {
                console.error('Notes listener error:', error);
              },
            );

          return () => unsubscribeNotes();
        },
        error => {
          console.error('Users listener error:', error);
        },
      );

    return () => {
      unsubscribeUsers();
    };
  }, []);

  const deleteUser = (item: DataList) => {
    const currentUserId = auth().currentUser?.uid;

    if (item.createdByUserId !== currentUserId) {
      Alert.alert('Action Denied', 'You can only delete your own notes.');
      return;
    }

    Alert.alert('Delete Item', 'Are you sure you want to delete this item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await firestore().collection('publicNotes').doc(item.id).delete();
        },
      },
    ]);
  };

  const handleEdit = (item: DataList) => {
    navigation.navigate('AddNotes', {
      item,
      isEdit: true,
    });
  };

  const renderItem = ({ item }: { item: DataList }) => {
    return (
      <View style={styles.card}>
        <View style={styles.actionRow}>
          <TouchableOpacity onPress={() => handleEdit(item)}>
            <Image source={images.write} style={styles.icon} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => deleteUser(item)}>
            <Image source={images.bin} style={styles.icon} />
          </TouchableOpacity>
        </View>
        <Text style={styles.text}>Title: {item.title}</Text>
        <Text style={styles.text}>Description: {item.description}</Text>
        <Text style={styles.meta}>Created By: {item.createdByName}</Text>

        {item.updatedByName && (
          <Text style={styles.meta}>Updated by: {item.updatedByName}</Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.flex}>
      <Text style={styles.header}>Welcome {user?.displayName}</Text>

      <FlatList
        data={dataList}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.gap}
      />

      <Button title="Logout" onPress={() => auth().signOut()} />
    </SafeAreaView>
  );
};

export default PublicNotes;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    fontSize: rf(25),
    textAlign: 'center',
    marginVertical: rh(10),
  },
  gap: { gap: rh(10) },
  card: {
    padding: 10,
    backgroundColor: colors.white,
    margin: rh(10),
    borderRadius: rw(10),
    //ios shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    // Android Shadow
    elevation: 5,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: rw(10),
  },
  icon: {
    width: rw(22),
    height: rh(22),
  },
  text: {
    fontSize: rf(14),
  },
  meta: {
    fontSize: rf(12),
    color: colors.mediumDarkGray,
  },
});
