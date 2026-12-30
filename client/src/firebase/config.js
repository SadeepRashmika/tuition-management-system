import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your live Firebase Web App configuration
export const firebaseConfig = {
  apiKey: "AIzaSyAcrkNmVqtDL-QcpRLZMK6yqviZHGyIe_A",
  authDomain: "tuition-management-syste-df354.firebaseapp.com",
  projectId: "tuition-management-syste-df354",
  storageBucket: "tuition-management-syste-df354.firebasestorage.app",
  messagingSenderId: "326494785177",
  appId: "1:326494785177:web:c23e58fb2ef9d159ffb208",
  measurementId: "G-54LLTS6896"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const getSecondaryAuth = () => {
  const existing = getApps().find(a => a.name === 'SecondaryAuth');
  const secApp = existing || initializeApp(firebaseConfig, 'SecondaryAuth');
  return getAuth(secApp);
};

export default app;
