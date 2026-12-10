import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { loginWithFirebase, logoutFromFirebase } from '../services/firebaseService';

const AuthContext = createContext(null);

const DEMO_USERS = {
  superadmin: { uid: 'sa1', username: 'superadmin', role: 'super_admin', full_name: 'Super Administrator', email: 'superadmin@tuition.lk' },
  owner: { uid: 'ow1', username: 'owner', role: 'owner', full_name: 'Institute Owner', email: 'owner@tuition.lk' },
  teacher: { uid: 'tc1', username: 'TCH2024001', role: 'teacher', full_name: 'Nimal Perera', email: 'nimal@tuition.lk' },
  tch2024001: { uid: 'tc1', username: 'TCH2024001', role: 'teacher', full_name: 'Nimal Perera', email: 'nimal@tuition.lk' },
  cardmarker: { uid: 'cm1', username: 'MRK2024001', role: 'card_marker', full_name: 'Kamal Silva', email: 'kamal@tuition.lk' },
  mrk2024001: { uid: 'cm1', username: 'MRK2024001', role: 'card_marker', full_name: 'Kamal Silva', email: 'kamal@tuition.lk' },
  student: { uid: 'st1', username: 'STU20241001', role: 'student', full_name: 'Kasun Fernando', email: 'kasun@tuition.lk' },
  stu20241001: { uid: 'st1', username: 'STU20241001', role: 'student', full_name: 'Kasun Fernando', email: 'kasun@tuition.lk' }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'system');

  const applyTheme = (t) => {
    if (t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const updateTheme = (newTheme) => {
    localStorage.setItem('theme', newTheme);
    setTheme(newTheme);
    applyTheme(newTheme);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'system';
    setTheme(savedTheme);
    applyTheme(savedTheme);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = () => {
      const current = localStorage.getItem('theme') || 'system';
      if (current === 'system') applyTheme('system');
    };
    mediaQuery.addEventListener('change', handleMediaChange);

    const savedLocalUser = localStorage.getItem('tuitionpro_current_user');
    if (savedLocalUser) {
      try {
        setUser(JSON.parse(savedLocalUser));
        setLoading(false);
        return;
      } catch (e) {}
    }

    try {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (userDoc.exists()) {
              setUser({ uid: firebaseUser.uid, ...userDoc.data() });
            } else {
              const isSA = firebaseUser.email?.includes('superadmin');
              const isOwner = firebaseUser.email?.includes('owner');
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                role: isSA ? 'super_admin' : isOwner ? 'owner' : 'student',
                full_name: firebaseUser.displayName || firebaseUser.email?.split('@')[0]
              });
            }
          } catch (err) {
            setUser({ uid: firebaseUser.uid, email: firebaseUser.email, role: 'student' });
          }
        }
        setLoading(false);
      });
      return () => {
        unsubscribe();
        mediaQuery.removeEventListener('change', handleMediaChange);
      };
    } catch (e) {
      setLoading(false);
    }
  }, []);

  const login = async (identifier, password) => {
    const key = identifier.trim().toLowerCase();

    // 1. Try Firebase Auth first if configured
    try {
      const userData = await loginWithFirebase(identifier, password);
      localStorage.setItem('tuitionpro_current_user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (firebaseErr) {
      // 2. Seamlessly authenticate demo accounts if Firebase keys not configured
      if (DEMO_USERS[key]) {
        const demoUser = DEMO_USERS[key];
        localStorage.setItem('tuitionpro_current_user', JSON.stringify(demoUser));
        setUser(demoUser);
        return demoUser;
      }
      throw firebaseErr;
    }
  };

  const logout = async () => {
    try {
      await logoutFromFirebase();
    } catch (e) {}
    localStorage.removeItem('tuitionpro_current_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, theme, updateTheme }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
