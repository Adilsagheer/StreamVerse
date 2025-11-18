export interface User {
  _id: string;
  firebaseUid: string;
  email: string;
  username: string;
  displayName: string;
  profilePicture: string;
  coverImage?: string;
  bio?: string;
  subscribersCount: number;
  totalViews: number;
  totalVideos: number;
  subscribedTo?: User[];
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Video {
  _id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  owner: User;
  views: number;
  likesCount: number;
  dislikesCount: number;
  commentsCount: number;
  tags: string[];
  category: VideoCategory;
  visibility: 'public' | 'private' | 'unlisted';
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export type VideoCategory = 
  | 'Gaming' 
  | 'Music' 
  | 'Sports' 
  | 'News' 
  | 'Education' 
  | 'Entertainment' 
  | 'Technology' 
  | 'Vlogs' 
  | 'Other';

export interface Comment {
  _id: string;
  content: string;
  video: string;
  author: User;
  parentComment?: string;
  replies: Comment[];
  likesCount: number;
  dislikesCount: number;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Playlist {
  _id: string;
  name: string;
  description: string;
  owner: User;
  videos: Video[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  _id: string;
  subscriber: string;
  subscribedTo: string;
  notificationsEnabled: boolean;
  createdAt: string;
}

export interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string, displayName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
}

export interface UploadProgress {
  video: number;
  thumbnail: number;
}
