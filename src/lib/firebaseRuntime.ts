import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { firebaseConfig } from './firebase';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const getAdminAuth = () => getAuth(app);
export { collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, orderBy, query, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
export { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';