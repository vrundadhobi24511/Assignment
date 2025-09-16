
import React from 'react';
import {View, Text, FlatList, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {CommentItem} from './types';

type Props = {
  comments: CommentItem[];
  onJump?: (t:number) => void;
};

export default function CommentsList({comments=[], onJump}: Props) {
  const render = ({item}:{item:CommentItem}) => (
    <TouchableOpacity onPress={()=> onJump && onJump(item.time)} style={styles.row}>
      <Image source={{uri: item.avatar}} style={styles.avatar} />
      <View style={{flex:1, marginLeft:8}}>
        <View style={{flexDirection:'row', justifyContent:'space-between'}}>
          <Text style={styles.user}>{item.user}</Text>
          <Text style={styles.time}>{formatTime(item.time)}</Text>
        </View>
        <Text style={styles.text}>{item.text}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{flex:1}}>
      <FlatList
        data={comments}
        keyExtractor={(i)=> i.id}
        renderItem={render}
        ListEmptyComponent={() => <Text style={{padding:12,color:'#666'}}>No comments yet</Text>}
      />
    </View>
  );
}

function formatTime(t:number|null|undefined){
  if (t===null || t===undefined) return '--:--';
  const sec = Math.floor(t%60);
  const m = Math.floor(t/60);
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

const styles = StyleSheet.create({
  row:{padding:12, borderBottomWidth:1, borderBottomColor:'#f0f0f0', flexDirection:'row'},
  avatar:{width:40, height:40, borderRadius:20},
  user:{fontWeight:'700'},
  time:{color:'#666'},
  text:{marginTop:4}
});
