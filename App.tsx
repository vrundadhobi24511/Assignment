
import React, {useEffect, useState} from 'react';
import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import VideoPlayer from '././src/VideoPlayer';
import CommentsList from '././src/CommentsList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CommentItem, DrawingPath} from '././src/types';

const COMMENTS_KEY = 'COMMENTS_V1';
const DRAWINGS_KEY = 'DRAWINGS_V1';

const seedComments: CommentItem[] = [
  {
    id: 'c1',
    user: 'Noah Green',
    avatar: 'https://i.pravatar.cc/60?img=3',
    time: 19,
    text: 'I think you forgot to change this one',
    createdAt: new Date().toISOString()
  },
  {
    id: 'c2',
    user: 'Amina Grace',
    avatar: 'https://i.pravatar.cc/60?img=5',
    time: 4,
    text: "Yeah, I think so too.",
    createdAt: new Date().toISOString()
  }
];

export default function App() {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [drawings, setDrawings] = useState<DrawingPath[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const c = await AsyncStorage.getItem(COMMENTS_KEY);
        const d = await AsyncStorage.getItem(DRAWINGS_KEY);
        if (c) setComments(JSON.parse(c));
        else {
          setComments(seedComments);
          await AsyncStorage.setItem(COMMENTS_KEY, JSON.stringify(seedComments));
        }
        if (d) setDrawings(JSON.parse(d));
      } catch (e) {
        console.warn('Storage load failed', e);
      }
    })();
  }, []);

  const saveComments = async (newComments: CommentItem[]) => {
    setComments(newComments);
    await AsyncStorage.setItem(COMMENTS_KEY, JSON.stringify(newComments));
  };

  const saveDrawings = async (newDrawings: DrawingPath[]) => {
    setDrawings(newDrawings);
    await AsyncStorage.setItem(DRAWINGS_KEY, JSON.stringify(newDrawings));
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Frame-like Video Review (TS Demo)</Text>
      <VideoPlayer
        comments={comments}
        onSaveComments={saveComments}
        drawings={drawings}
        onSaveDrawings={saveDrawings}
      />
      <View style={styles.list}>
        <CommentsList
          comments={comments}
          onJump={(t) => {
            // VideoPlayer handles jump via event bridge; left simple here.
            console.log('Jump requested to', t);
          }}
        />
      </View>
      <View style={styles.footer}>
        <Text style={{fontSize:12,color:'#666'}}>Saved locally using AsyncStorage</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex:1, backgroundColor:'#fff'},
  header: {fontSize:18, fontWeight:'600', padding:12, textAlign:'center'},
  list: {flex:0.9},
  footer: {padding:8, alignItems:'center'}
});
