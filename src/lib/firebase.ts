import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDdDyEmG0ey2ZH7LFMU4xli9Jf87fh8Upc',
  authDomain: 'melodic-aleph-lc62s.firebaseapp.com',
  projectId: 'melodic-aleph-lc62s',
  storageBucket: 'melodic-aleph-lc62s.firebasestorage.app',
  messagingSenderId: '199036830994',
  appId: '1:199036830994:web:0b0641c68be971ebf19fcb',
};

export const FIRESTORE_DATABASE_ID =
  'ai-studio-ghthigienizaespa-79a80ce5-7166-40bd-a835-b81f918c9a64';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, FIRESTORE_DATABASE_ID);
