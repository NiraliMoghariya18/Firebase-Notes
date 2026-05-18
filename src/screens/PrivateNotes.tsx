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

const PrivateNotes = () => {
  const user = auth().currentUser;
  const [dataList, setDataList] = useState<DataList[]>([]);
  const navigation = useNavigation<BottomTabNavigationProp<TabRootScreen>>();
  useEffect(() => {
    const userId = auth().currentUser?.uid;
    const unsubscribe = firestore()
      .collection('publicNotes')
      .orderBy('createdAt', 'desc')
      .onSnapshot(snapshot => {
        const list: DataList[] = snapshot.docs
          .filter(doc => {
            const data = doc.data();
            return data.isEnabled === true && data.createdByUserId === userId;
          })
          .map(doc => {
            return {
              ...doc.data(),
              id: doc.id,
            };
          });

        setDataList(list);
      });

    return unsubscribe;
  }, []);

  const deleteUser = (item: DataList) => {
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

  // function handleEdit(item: DataList) {
  //   navigation.navigate('AddNotes', {
  //     item,
  //     isEdit: true,
  //   });
  // }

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
            <Image
              source={images.write}
              style={styles.icon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteUser(item)}>
            <Image
              source={images.bin}
              style={styles.icon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.text}>Title: {item.title}</Text>
        <Text style={styles.text}>Description: {item.description}</Text>

        {item.updatedAt && (
          <Text style={styles.meta}>
            UpdatedAt:{' '}
            {new Date(item.updatedAt._seconds * 1000).toLocaleString()}
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center' }}>
      <Text
        style={{
          fontSize: rf(25),
          textAlign: 'center',
        }}
      >
        Welcome {user?.email}
      </Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: rh(40),
  },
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
    color: 'gray',
    marginTop: rh(5),
  },
});

export default PrivateNotes;
