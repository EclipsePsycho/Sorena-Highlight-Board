import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, limit, getDocs, doc, setDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { getUserProfile } from './lib/auth-service';
import { updateDoc } from 'firebase/firestore';
import { User } from './types';
import LoginScreen from './components/LoginScreen';
import Board from './components/Board';
import SorenaHub from './components/SorenaHub';
import ConnectionStatusBar from './components/ConnectionStatusBar';
import { Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<'hub' | 'board'>('hub');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let profile = await getUserProfile(firebaseUser.uid);
        
        // Recovery: If user is authenticated but Firestore profile is missing
        if (!profile && firebaseUser.email) {
          const employeeId = firebaseUser.email.split('@')[0];
          const recoveredData = {
            firstName: 'همکار',
            lastName: 'سورنا',
            employeeId: employeeId,
            email: firebaseUser.email,
            isAdmin: employeeId.includes('admin') || employeeId === 'velcior',
            avatar: '👤',
            createdAt: new Date().toISOString() as any
          };
          
          try {
            await setDoc(doc(db, 'users', firebaseUser.uid), recoveredData);
            profile = { id: firebaseUser.uid, ...recoveredData } as User;
          } catch (e) {
            console.error("Failed to recover profile", e);
          }
        }
        
        if (profile && profile.employeeId.toLowerCase() === 'admin.sorena' && (profile.xp || 0) < 35000) {
          await updateDoc(doc(db, 'users', firebaseUser.uid), { xp: 35000 });
          profile.xp = 35000;
        }

        setUser(profile);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col items-center justify-center p-8 relative overflow-hidden" dir="rtl">
      {/* Background Decoration */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 text-[40rem] font-black leading-none">S</div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="w-24 h-24 bg-white rounded-[32px] shadow-2xl flex items-center justify-center mb-8 relative border border-warm-divider/20">
          <div className="text-4xl">🏢</div>
          <motion.div 
            animate={{ 
              rotate: 360,
              strokeDashoffset: [250, 0]
            }}
            transition={{ 
              rotate: { duration: 2, repeat: Infinity, ease: "linear" },
              strokeDashoffset: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
            }}
            className="absolute -inset-1"
          >
            <svg className="w-full h-full" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="250"
                className="text-soft-gold"
              />
            </svg>
          </motion.div>
        </div>

        <h2 className="text-2xl font-black text-editorial-ink mb-1 tracking-tight">پیش‌خوان سورنا</h2>
        <div className="flex flex-col items-center space-y-2">
          <p className="text-[10px] text-editorial-muted font-bold uppercase tracking-[0.4em] opacity-50">Sorena Ecosystem</p>
          <div className="flex items-center gap-2 text-editorial-muted font-medium bg-white/50 px-4 py-2 rounded-full border border-warm-divider/20 shadow-sm mt-4">
             <Loader2 className="w-3 h-3 animate-spin" />
             <span className="text-[10px] font-bold">در حال اتصال به سرور...</span>
          </div>
        </div>
      </motion.div>
      
      <div className="absolute bottom-12 text-center">
        <p className="text-[9px] text-editorial-muted font-bold uppercase tracking-[0.6em] opacity-20">© 2026 Dayere Marketing Agency</p>
      </div>
    </div>
    );
  }

  const renderContent = () => {
    if (!user) return <LoginScreen />;
    
    if (currentPage === 'hub') {
      return <SorenaHub user={user} onNavigate={(page) => setCurrentPage(page === 'highlight-board' ? 'board' : 'hub')} />;
    }
    
    return <Board user={user} onBackToHub={() => setCurrentPage('hub')} />;
  };

  return (
    <div className="font-sans">
      <ConnectionStatusBar />
      <AnimatePresence mode="wait">
        <motion.div
           key={user ? currentPage : 'login'}
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           transition={{ duration: 0.3 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}


