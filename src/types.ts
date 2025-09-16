
export interface CommentItem {
  id: string;
  user: string;
  avatar: string;
  time: number;
  text: string;
  x?: number;
  y?: number;
  createdAt: string;
}

export interface DrawingPath {
  d: string;
  color: string;
}
