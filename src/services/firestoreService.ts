import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  type DocumentData,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Project, Scene, Character, MediaFile } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const firestoreService = {
  // Projects
  async createProject(projectData: Partial<Project>): Promise<string> {
    const userId = auth.currentUser?.uid;
    if (!userId) throw new Error("User not authenticated");

    const projectsRef = collection(db, 'projects');
    const newProjectRef = doc(projectsRef);
    const now = serverTimestamp();

    const newProject: Partial<Project> = {
      ...projectData,
      id: newProjectRef.id,
      userId,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      scenesCount: 0,
      totalDuration: 0,
    };

    try {
      await setDoc(newProjectRef, newProject);
      return newProjectRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'projects');
      return '';
    }
  },

  async getProjects(): Promise<Project[]> {
    const userId = auth.currentUser?.uid;
    if (!userId) return [];

    const q = query(
      collection(db, 'projects'),
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );

    try {
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'projects');
      return [];
    }
  },

  async getProject(id: string): Promise<Project | null> {
    const docRef = doc(db, 'projects', id);
    try {
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? (docSnap.data() as Project) : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `projects/${id}`);
      return null;
    }
  },

  async updateProject(id: string, data: Partial<Project>): Promise<void> {
    const docRef = doc(db, 'projects', id);
    try {
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
    }
  },

  async deleteProject(id: string): Promise<void> {
    const docRef = doc(db, 'projects', id);
    try {
      // Note: Subcollections like 'scenes' should ideally be deleted too, 
      // but client-side deletion of subcollections is not atomic in Firestore.
      // Usually done via Cloud Functions or recursive client calls.
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
    }
  },

  // Scenes
  async createScene(projectId: string, sceneData: Partial<Scene>): Promise<string> {
    const scenesRef = collection(db, 'projects', projectId, 'scenes');
    const newSceneRef = doc(scenesRef);
    
    try {
      await setDoc(newSceneRef, {
        ...sceneData,
        id: newSceneRef.id,
        projectId,
      });
      return newSceneRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `projects/${projectId}/scenes`);
      return '';
    }
  },

  async updateScene(projectId: string, sceneId: string, data: Partial<Scene>): Promise<void> {
    const docRef = doc(db, 'projects', projectId, 'scenes', sceneId);
    try {
      await updateDoc(docRef, data);
      
      // Also update project's updatedAt
      const projectRef = doc(db, 'projects', projectId);
      await updateDoc(projectRef, { updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}/scenes/${sceneId}`);
    }
  },

  async deleteScene(projectId: string, sceneId: string): Promise<void> {
    const docRef = doc(db, 'projects', projectId, 'scenes', sceneId);
    try {
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}/scenes/${sceneId}`);
    }
  },

  getScenes(projectId: string, callback: (scenes: Scene[]) => void) {
    const q = query(collection(db, 'projects', projectId, 'scenes'), orderBy('order', 'asc'));
    
    return onSnapshot(q, (snapshot) => {
      const scenes = snapshot.docs.map(doc => doc.data() as Scene);
      callback(scenes);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `projects/${projectId}/scenes`);
    });
  }
};
