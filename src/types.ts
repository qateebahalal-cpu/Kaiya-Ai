export interface UserData {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  description: string;
  language: string;
  status: 'draft' | 'processing' | 'completed' | 'failed';
  template: string;
  quality: string;
  totalDuration: number;
  scenesCount: number;
  thumbnailPath: string;
  createdAt: any;
  updatedAt: any;
}

export interface Scene {
  id: string;
  projectId: string;
  order: number;
  text: string;
  duration: number;
  status: string;
  voiceConfig: VoiceConfig;
  visualConfig: VisualConfig;
  characterConfig: CharacterConfig;
}

export interface VoiceConfig {
  voiceId: string;
  speed: number;
  pitch: number;
  emotion: string;
  volume: number;
}

export interface VisualConfig {
  backgroundType: 'color' | 'gradient' | 'image' | 'video' | 'animated';
  backgroundColor: string;
  backgroundPath: string;
  transitionEffect: string;
  textOverlays: TextOverlay[];
}

export interface TextOverlay {
  id: string;
  text: string;
  position: { x: number; y: number };
  size: number;
  font: string;
  color: string;
  animationIn: string;
  animationOut: string;
  startTime: number;
  endTime: number;
}

export interface CharacterConfig {
  characterId: string;
  scale: number;
  position: { x: number; y: number };
}

export interface Character {
  id: string;
  userId: string;
  name: string;
  category: string;
  style: string;
  skeletonData: any;
  visualParts: any[];
  materials: any;
  outfits: any[];
  gestures: any;
  voiceId: string;
}

export interface MediaFile {
  id: string;
  userId: string;
  name: string;
  type: string;
  size: number;
  dimensions?: { width: number; height: number };
  duration?: number;
  path: string;
  url: string;
  createdAt: any;
}
