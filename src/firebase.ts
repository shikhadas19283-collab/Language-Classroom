import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAXpE49b0F_yVMvSojIOJIqo4dIumYe_cU',
  authDomain: 'edunexus-ai-48076.firebaseapp.com',
  projectId: 'edunexus-ai-48076',
  storageBucket: 'edunexus-ai-48076.firebasestorage.app',
  messagingSenderId: '228682156285',
  appId: '1:228682156285:web:e98d179b8b08a88f2d9694',
  measurementId: 'G-T9XZFBJD26',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
