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
import { Items } from './AddNotes';
import { colors } from '../utils/color';
import { DataList } from '../types/screens';

const PublicNotes = () => {
  const user = auth().currentUser;
  const navigation = useNavigation<BottomTabNavigationProp<TabRootScreen>>();

  const [dataList, setDataList] = useState<DataList[]>([]);
  console.log('dataList :>> ', dataList);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('publicNotes')
      .orderBy('createdAt', 'desc')
      .onSnapshot(snapshot => {
        // const list = snapshot.docs.map(doc => ({
        //   id: doc.id,
        //   key: doc?.id,
        //   ...doc.data(),
        // }));

        // setDataList(list);

        const list: DataList[] = snapshot.docs.map(doc => {
          const data = doc.data();

          return {
            id: doc.id,
            key: doc.id,
            createdByName: data.createdByName ?? '',
            createdByUserId: data.createdByUserId ?? '',
            updatedAt: data.updatedAt,
            updatedByName: data.updatedByName ?? '',
            updatedByUserId: data.updatedByUserId ?? '',
            createdAt: data.createdAt,
            description: data.description,
            title: data.title,
            isEnabled: data.isEnabled,
          };
        });

        setDataList(list);
      });

    return unsubscribe;
  }, []);

  const deleteUser = (item: Items) => {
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
        onPress: () => {
          firestore()
            .collection('publicNotes')
            .doc(item.id)
            .delete()
            .then(() => {
              setDataList(prev => prev.filter(i => i.id !== item.id));
            });
        },
      },
    ]);
  };

  const handleEdit = (item: Items) => {
    navigation.navigate('AddNotes', {
      item,
      isEdit: true,
    });
  };

  const renderItem = ({ item }: { item: Items }) => {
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
        <Text style={styles.meta}>Created By: {item.createdByName}</Text>\
        {item.updatedAt && (
          <Text style={styles.meta}>
            Updated by: {item.updatedByName} on{' '}
            {new Date(item.updatedAt._seconds * 1000).toLocaleString()}
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Text style={styles.header}>Welcome {user?.email}</Text>

      <FlatList
        data={dataList}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ gap: rh(10) }}
      />

      <Button title="Logout" onPress={() => auth().signOut()} />
    </SafeAreaView>
  );
};

export default PublicNotes;

const styles = StyleSheet.create({
  header: {
    fontSize: rf(25),
    textAlign: 'center',
    marginVertical: rh(10),
  },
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
