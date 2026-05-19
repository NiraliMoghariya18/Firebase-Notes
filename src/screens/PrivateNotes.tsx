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

const PrivateNotes = () => {
  const user = auth().currentUser;
  const [dataList, setDataList] = useState<DataList[]>([]);
  const navigation = useNavigation<BottomTabNavigationProp<TabRootScreen>>();

  useEffect(() => {
    const publicNotes = async () => {
      const userId = auth().currentUser?.uid;

      const a = await firestore()
        .collection('publicNotes')
        .where('isEnabled', '==', true)
        .where('createdByUserId', '==', userId)
        .get();

      const list = a.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
      }));

      const sortedData = [...list].sort((a: DataList, b: DataList) => {
        return moment(b.createdAt).diff(moment(a.createdAt));
      });

      setDataList(sortedData);
    };
    publicNotes();
  }, []);

  const deleteUser = (item: DataList) => {
    Alert.alert('Delete Item', 'Are you sure you want to delete this item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await firestore().collection('publicNotes').doc(item.id).delete();
          setDataList(prevList =>
            prevList.filter(items => items.id !== item.id),
          );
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

        {item.updated_At && (
          <Text style={styles.meta}>
            UpdatedAt:{' '}
            {moment(item.updated_At).format('MMMM Do YYYY, h:mm:ss a')}
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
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

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center' },
  header: {
    fontSize: rf(25),
    textAlign: 'center',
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
  gap: { gap: rh(10) },
});

export default PrivateNotes;
