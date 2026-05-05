import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy, 
  where,
  addDoc, 
  serverTimestamp, 
  writeBatch,
  doc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { User, Category, Highlight, CategoryType, CategoryColor } from '../types';
import Header from './Header';
import CategorySection from './CategorySection';
import SpotlightBanner from './SpotlightBanner';
import { motion, AnimatePresence } from 'framer-motion';
import { toPersianDigits } from '../utils/jalali';
import { Plus, Settings, Users, Box, Database, LayoutGrid, HelpCircle, Bell } from 'lucide-react';
import AddHighlightModal from './modals/AddHighlightModal';
import AddCategoryModal from './modals/AddCategoryModal';
import ProfileModal from './ProfileModal';
import UserManagerModal from './UserManagerModal';
import MasterInspector from './modals/MasterInspector';
import TutorialModal from './modals/TutorialModal';
import NotificationCenter from './NotificationCenter';

interface BoardProps {
  user: User;
  onBackToHub: () => void;
}

export default function Board({ user, onBackToHub }: BoardProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [showAddHighlight, setShowAddHighlight] = useState<string | null>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showUserManager, setShowUserManager] = useState(false);
  const [showMasterInspector, setShowMasterInspector] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const isMaster = user.employeeId.toLowerCase() === 'admin.sorena';

  useEffect(() => {
    const qCats = query(collection(db, 'categories'), orderBy('order', 'asc'));
    const unsubscribeCats = onSnapshot(qCats, (snapshot) => {
      setCategories(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category)));
    });

    const qHighs = query(collection(db, 'highlights'), orderBy('createdAt', 'desc'));
    const unsubscribeHighs = onSnapshot(qHighs, (snapshot) => {
      setHighlights(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Highlight)));
    });

    return () => {
      unsubscribeCats();
      unsubscribeHighs();
    };
  }, []);

  useEffect(() => {
    const qUsers = query(collection(db, 'users'));
    const unsubscribeUsers = onSnapshot(qUsers, (snapshot) => {
      setAllUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as User)));
    });
    return () => unsubscribeUsers();
  }, []);

  useEffect(() => {
    if (!user) return;
    const qNotifs = query(
      collection(db, 'notifications'),
      where('userId', '==', user.id),
      where('read', '==', false)
    );
    const unsubscribeNotifs = onSnapshot(qNotifs, (snapshot) => {
      setUnreadCount(snapshot.docs.length);
    });
    return () => unsubscribeNotifs();
  }, [user]);

  const seedData = async () => {
    const batch = writeBatch(db);
    
    const defaultCats = [
      { name: 'عملکرد برتر', type: CategoryType.Performance, color: CategoryColor.Green, order: 1, createdAt: serverTimestamp() },
      { name: 'فرهنگ و شخصیت', type: CategoryType.Culture, color: CategoryColor.Orange, order: 2, createdAt: serverTimestamp() },
      { name: 'تحلیل سیستم', type: CategoryType.System, color: CategoryColor.Blue, order: 3, createdAt: serverTimestamp() },
    ];

    defaultCats.forEach(cat => {
      const newDoc = doc(collection(db, 'categories'));
      batch.set(newDoc, cat);
    });

    await batch.commit();
  };

  const spotlight = highlights.find(h => h.isSpotlight);

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden">
      <Header user={user} onProfileClick={() => setShowProfile(true)} />
      
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-16 relative">
        <AnimatePresence mode="wait">
          {spotlight && (
            <motion.div 
              key="spotlight"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <SpotlightBanner highlight={spotlight} allUsers={allUsers} />
            </motion.div>
          )}
        </AnimatePresence>

        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in-scale">
            <div className="text-8xl mb-6">🌱</div>
            <h2 className="text-2xl font-bold text-warm-ink mb-2">تابلو خالیه! بیا شروع کنیم</h2>
            <button 
              onClick={seedData}
              className="mt-4 px-8 py-3 bg-warm-ink text-warm-surface rounded-2xl font-bold hover:scale-105 active:scale-95 transition-all"
            >
              بارگذاری ساختار اولیه
            </button>
          </div>
        ) : (
          <div className="space-y-16 mt-16">
            {categories.map((cat) => (
              <CategorySection 
                key={cat.id} 
                category={cat} 
                highlights={highlights.filter(h => h.categoryId === cat.id)}
                user={user}
                allUsers={allUsers}
                onAdd={() => setShowAddHighlight(cat.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Admin Actions FAB */}
      {user.isAdmin && (
        <div className="fixed bottom-8 left-8 flex flex-col space-y-4">
          {isMaster && (
            <button 
              onClick={() => setShowMasterInspector(true)}
              className="w-14 h-14 bg-editorial-ink/60 backdrop-blur-md border border-white/20 shadow-xl rounded-2xl flex items-center justify-center hover:-translate-y-1 transition-all group"
              title="مرکز کنترل داده (Inspector)"
            >
              <Database className="w-6 h-6 text-white" />
            </button>
          )}
          <button 
            onClick={() => setShowUserManager(true)}
            className="w-14 h-14 bg-white/60 backdrop-blur-md border border-black/5 shadow-xl rounded-2xl flex items-center justify-center hover:-translate-y-1 transition-all group"
            title="مدیریت کاربران"
          >
            <Users className="w-6 h-6 text-editorial-ink" />
          </button>
          {isMaster && (
            <button 
              onClick={() => setShowAddCategory(true)}
              className="w-14 h-14 bg-white/60 backdrop-blur-md border border-black/5 shadow-xl rounded-2xl flex items-center justify-center hover:-translate-y-1 transition-all group"
              title="افزودن دسته‌بندی"
            >
              <Plus className="w-6 h-6 text-editorial-ink" />
            </button>
          )}
        </div>
      )}

      {showAddHighlight && (
        <AddHighlightModal 
          categoryId={showAddHighlight} 
          onClose={() => setShowAddHighlight(null)} 
        />
      )}

      {showAddCategory && (
        <AddCategoryModal 
          onClose={() => setShowAddCategory(false)} 
        />
      )}

      {showProfile && (
        <ProfileModal 
          user={user} 
          onClose={() => setShowProfile(false)} 
        />
      )}

      {showUserManager && (
        <UserManagerModal 
          currentUser={user}
          onClose={() => setShowUserManager(false)} 
        />
      )}

      {showMasterInspector && (
        <MasterInspector 
          currentUser={user}
          onClose={() => setShowMasterInspector(false)}
        />
      )}

      {showTutorial && (
        <TutorialModal 
          onClose={() => setShowTutorial(false)} 
        />
      )}

      {showNotifications && (
        <NotificationCenter 
          onClose={() => setShowNotifications(false)} 
        />
      )}

      {/* Navigation FAB */}
      <div className="fixed bottom-8 right-8 flex flex-col space-y-4">
        <button 
          onClick={() => setShowNotifications(true)}
          className="relative w-14 h-14 bg-white/60 backdrop-blur-md border border-black/5 shadow-xl rounded-2xl flex items-center justify-center hover:-translate-y-1 transition-all group"
          title="اعلان‌ها"
        >
          <Bell className="w-6 h-6 text-editorial-ink" />
          {unreadCount > 0 && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -left-1 w-6 h-6 bg-soft-gold text-editorial-ink text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-lg"
            >
              {toPersianDigits(unreadCount)}
            </motion.span>
          )}
        </button>
        <button 
          onClick={() => setShowTutorial(true)}
          className="w-14 h-14 bg-soft-gold text-editorial-ink shadow-xl rounded-2xl flex items-center justify-center hover:-translate-y-1 transition-all group"
          title="راهنمای پلتفرم"
        >
          <HelpCircle className="w-6 h-6" />
        </button>
        <button 
          onClick={onBackToHub}
          className="w-14 h-14 bg-white/60 backdrop-blur-md border border-black/5 shadow-xl rounded-2xl flex items-center justify-center hover:-translate-y-1 transition-all group"
          title="بازگشت به خانه"
        >
          <LayoutGrid className="w-6 h-6 text-editorial-ink" />
        </button>
      </div>
    </div>
  );
}


