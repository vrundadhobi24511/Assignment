
import React, {useRef, useState, useEffect} from 'react';
import {View, PanResponder, StyleSheet, TouchableOpacity, Text} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {DrawingPath} from './types';

type Props = {
  visible?: boolean;
  drawings?: DrawingPath[];
  onSave?: (d: DrawingPath[]) => void;
};

export default function DrawingCanvas({visible=false, drawings=[], onSave}: Props) {
  const [paths, setPaths] = useState<DrawingPath[]>(drawings || []);
  const [current, setCurrent] = useState<string>('');
  const [color, setColor] = useState<string>('#FF0000');

  useEffect(()=> setPaths(drawings || []), [drawings]);

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: ()=> visible,
    onPanResponderGrant: (e, g) => {
      const x = e.nativeEvent.locationX;
      const y = e.nativeEvent.locationY;
      setCurrent(`M ${x} ${y}`);
    },
    onPanResponderMove: (e, g) => {
      const x = e.nativeEvent.locationX;
      const y = e.nativeEvent.locationY;
      setCurrent(prev => prev + ` L ${x} ${y}`);
    },
    onPanResponderRelease: () => {
      if (current) {
        const p: DrawingPath = {d: current, color};
        const updated = [...paths, p];
        setPaths(updated);
        onSave && onSave(updated);
        setCurrent('');
      }
    }
  })).current;

  if (!visible) return null;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.toolbar}>
        <TouchableOpacity onPress={()=> setColor('#FF0000')} style={styles.colorBtn}><Text>Red</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=> setColor('#00FF00')} style={styles.colorBtn}><Text>Green</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=> setColor('#0000FF')} style={styles.colorBtn}><Text>Blue</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=> setColor('#FFFF00')} style={styles.colorBtn}><Text>Yellow</Text></TouchableOpacity>
      </View>
      <View style={styles.canvas} {...panResponder.panHandlers}>
        <Svg style={{flex:1}}>
          {paths.map((p,i)=> <Path key={i} d={p.d} stroke={p.color || '#f00'} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
          {current ? <Path d={current} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay:{...StyleSheet.absoluteFillObject, justifyContent:'flex-start'},
  toolbar:{height:44, flexDirection:'row', padding:6, backgroundColor:'rgba(255,255,255,0.95)', alignItems:'center'},
  colorBtn:{padding:8, marginRight:6, backgroundColor:'#eee', borderRadius:6},
  canvas:{flex:1}
});
