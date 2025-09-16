
import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
  Dimensions,
  TextInput,
  Modal
} from 'react-native';
import Video from 'react-native-video';
import DrawingCanvas from './DrawingCanvas';
import {CommentItem, DrawingPath} from './types';
import {v4 as uuidv4} from './uuid';

const {width: SCREEN_W} = Dimensions.get('window');

type Props = {
  comments: CommentItem[];
  onSaveComments?: (c: CommentItem[]) => void;
  drawings: DrawingPath[];
  onSaveDrawings?: (d: DrawingPath[]) => void;
};

export default function VideoPlayer({comments=[], onSaveComments, drawings=[], onSaveDrawings}: Props) {
  const playerRef = useRef<any>(null);
  const [paused, setPaused] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [showCommentInput, setShowCommentInput] = useState<boolean>(false);
  const [commentText, setCommentText] = useState<string>('');
  const [pins, setPins] = useState<CommentItem[]>(comments || []);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [seekingPreview, setSeekingPreview] = useState<number | null>(null);

  useEffect(()=>{ setPins(comments || []) }, [comments]);

  const onProgress = (p: {currentTime:number}) => {
    setCurrentTime(p.currentTime);
  };
  const onLoad = (meta: any) => {
    setDuration(meta.duration || 0);
  };

  const togglePlay = () => setPaused(!paused);

  // Gesture-based horizontal pan to seek
  const pan = useRef({startX:0, startTime:0});
  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (e, g) => {
      pan.current.startX = g.x0;
      pan.current.startTime = currentTime;
    },
    onPanResponderMove: (e, g) => {
      const dx = g.moveX - pan.current.startX;
      const delta = (dx / SCREEN_W) * duration * 0.9;
      let t = pan.current.startTime + delta;
      if (t < 0) t = 0;
      if (t > duration) t = duration;
      setSeekingPreview(t);
    },
    onPanResponderRelease: (e, g) => {
      if (seekingPreview != null) {
        playerRef.current.seek(seekingPreview);
        setCurrentTime(seekingPreview);
      }
      setSeekingPreview(null);
    }
  })).current;

  const addTimestampComment = () => {
    setShowCommentInput(true);
  };

  const submitComment = () => {
    const newPin: CommentItem = {
      id: uuidv4(),
      user: 'You',
      avatar: 'https://i.pravatar.cc/60',
      time: Math.floor(currentTime),
      text: commentText,
      createdAt: new Date().toISOString()
    };
    const updated = [...pins, newPin].sort((a,b)=>a.time-b.time);
    setPins(updated);
    onSaveComments && onSaveComments(updated);
    setCommentText('');
    setShowCommentInput(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.videoWrapper} {...panResponder.panHandlers}>
        <Video
          ref={playerRef}
          source={{uri: 'https://www.w3schools.com/html/mov_bbb.mp4'}}
          style={styles.video}
          paused={paused}
          onProgress={onProgress}
          onLoad={onLoad}
          resizeMode="contain"
        />
        <DrawingCanvas
          visible={isDrawing}
          drawings={drawings}
          onSave={(newDrawings)=> onSaveDrawings && onSaveDrawings(newDrawings)}
        />
        <View style={styles.controls}>
          <TouchableOpacity onPress={togglePlay} style={styles.controlBtn}>
            <Text style={{fontSize:16}}>{paused ? 'Play' : 'Pause'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={()=> addTimestampComment()} style={styles.controlBtn}>
            <Text>Add comment @ {formatTime(currentTime)}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={()=> setIsDrawing(!isDrawing)} style={styles.controlBtn}>
            <Text>{isDrawing ? 'Close Drawing' : 'Draw'}</Text>
          </TouchableOpacity>
          <Text style={{padding:8}}>{formatTime(seekingPreview ?? currentTime)} / {formatTime(duration)}</Text>
        </View>
      </View>

      <Modal visible={showCommentInput} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={{fontWeight:'600'}}>Add Comment at {formatTime(currentTime)}</Text>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Write your comment..."
              style={styles.input}
              multiline
            />
            <View style={{flexDirection:'row', justifyContent:'flex-end'}}>
              <TouchableOpacity onPress={()=>{ setShowCommentInput(false); setCommentText(''); }} style={{padding:8}}>
                <Text>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submitComment} style={{padding:8}}>
                <Text style={{fontWeight:'600'}}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  container:{flex:1},
  videoWrapper:{height:280, backgroundColor:'#000', alignItems:'center', justifyContent:'center'},
  video:{...StyleSheet.absoluteFillObject},
  controls:{position:'absolute', bottom:8, left:8, right:8, flexDirection:'row', alignItems:'center', justifyContent:'space-between'},
  controlBtn:{backgroundColor:'rgba(255,255,255,0.9)', padding:8, borderRadius:6, marginRight:8},
  modalOverlay:{flex:1, backgroundColor:'rgba(0,0,0,0.4)', justifyContent:'center', padding:20},
  modal:{backgroundColor:'#fff', borderRadius:8, padding:12},
  input: {height:100, borderWidth:1, borderColor:'#eee', marginTop:8, padding:8, borderRadius:6}
});
