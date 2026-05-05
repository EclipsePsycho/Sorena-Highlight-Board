import { Timestamp } from 'firebase/firestore';

export enum CategoryType {
  Performance = 'performance',
  Culture = 'culture',
  System = 'system',
  Recognition = 'recognition'
}

export enum CategoryColor {
  Green = 'green',
  Orange = 'orange',
  Blue = 'blue',
  Black = 'black'
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  employeeId: string;
  email: string;
  department?: string;
  isAdmin: boolean;
  avatar: string;
  xp: number;
  level: number;
  bio?: string;
  profilePicURL?: string;
  createdAt: Timestamp;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: CategoryColor;
  order: number;
  createdAt: Timestamp;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'highlight' | 'reaction' | 'comment';
  title: string;
  message: string;
  highlightId: string;
  read: boolean;
  createdAt: Timestamp;
}

export interface Highlight {
  id: string;
  title: string;
  description?: string;
  employeeName: string;
  userId: string;
  categoryId: string;
  createdAt: Timestamp;
  isSpotlight: boolean;
  spotlightEmoji?: string;
  reactions: {
    fire: string[];
    handshake: string[];
    bulb: string[];
    heart: string[];
  };
}

export interface Comment {
  id: string;
  highlightId: string;
  parentId?: string | null;
  authorId: string;
  authorName: string;
  text: string;
  anonymousEmoji: string;
  createdAt: Timestamp;
}
