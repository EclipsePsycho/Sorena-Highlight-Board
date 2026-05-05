import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc, deleteDoc, writeBatch, getDocs } from 'firebase/firestore';
import { Notification } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, BellOff, Check, Trash2, X, Sparkles, MessageCircle, Heart } from 'lucide-react';
import { toPersianDigits } from '../utils/jalali';

interface NotificationCenterProps {
  onClose: () => void;
}

export default function NotificationCenter({ onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const markAsRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const markAllRead = async () => {
    const batch = writeBatch(db);
    notifications.filter(n => !n.read).forEach(n => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
  };

  const deleteNotification = async (id: string) => {
    await deleteDoc(doc(db, 'notifications', id));
  };

  const clearAll = async () => {
    if (!confirm('آیا از حذف تمام اعلان‌ها مطمئن هستید؟')) return;
    const batch = writeBatch(db);
    notifications.forEach(n => {
      batch.delete(doc(db, 'notifications', n.id));
    });
    await batch.commit();
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'highlight': return <Sparkles className="w-4 h-4 text-soft-gold" />;
      case 'comment': return <MessageCircle className="w-4 h-4 text-soft-blue" />;
      case 'reaction': return <Heart className="w-4 h-4 text-soft-red" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end" dir="rtl">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-editorial-ink/20 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-editorial-line/20 flex items-center justify-between bg-warm-bg/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-editorial-ink text-white rounded-xl flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-editorial-ink">مرکز اعلان‌ها</h2>
              <p className="text-[10px] text-editorial-muted font-bold uppercase tracking-widest">با خبر باش از اتفاقات تیم</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-warm-bg rounded-xl transition-all">
            <X className="w-5 h-5 text-editorial-ink" />
          </button>
        </div>

        {/* Actions Bar */}
        {notifications.length > 0 && (
          <div className="px-6 py-3 border-b border-editorial-line/10 flex gap-4">
            <button 
              onClick={markAllRead}
              className="text-[10px] font-black text-editorial-muted hover:text-editorial-ink transition-all flex items-center gap-1"
            >
              <Check className="w-3 h-3" />
              همه‌ خوانده شد
            </button>
            <button 
              onClick={clearAll}
              className="text-[10px] font-black text-red-400 hover:text-red-600 transition-all flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              پاک کردن همه
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
          {loading ? (
            <div className="h-full flex items-center justify-center opacity-20">
              <Bell className="w-8 h-8 animate-bounce" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center p-8">
              <BellOff className="w-12 h-12 mb-4" />
              <p className="text-sm font-bold">فعلاً خبری نیست!</p>
              <p className="text-[10px] mt-1">وقتی کسی برایت هایلایت ثبت کند اینجا با خبر می‌شوی.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`group relative p-4 rounded-2xl border transition-all ${
                    n.read 
                      ? 'bg-white border-editorial-line/10 opacity-70' 
                      : 'bg-warm-bg border-soft-gold/30 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 w-8 h-8 rounded-lg flex items-center justify-center ${
                      n.read ? 'bg-editorial-bg' : 'bg-white shadow-sm'
                    }`}>
                      {getIcon(n.type)}
                    </div>
                    
                    <div className="flex-1" onClick={() => !n.read && markAsRead(n.id)}>
                      <h3 className={`text-xs font-black ${n.read ? 'text-editorial-muted' : 'text-editorial-ink'}`}>
                        {n.title}
                      </h3>
                      <p className="text-[11px] text-editorial-body mt-1 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="text-[8px] text-editorial-muted font-bold block mt-2 opacity-60">
                        {toPersianDigits(new Date(n.createdAt?.toDate()).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }))}
                      </span>
                    </div>

                    <button 
                      onClick={() => deleteNotification(n.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {!n.read && (
                    <div className="absolute top-4 left-4 w-2 h-2 bg-soft-gold rounded-full shadow-[0_0_10px_rgba(196,165,113,0.5)]" />
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
