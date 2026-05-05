import React, { useState, useEffect } from 'react';
import { User, Category, Highlight } from '../../types';
import { db } from '../../lib/firebase';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Database, Users, Tag, MessageSquare, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { toPersianDigits } from '../../utils/jalali';
import { deleteEmployee } from '../../lib/auth-service';

interface MasterInspectorProps {
  currentUser: User;
  onClose: () => void;
}

type TabType = 'users' | 'categories' | 'highlights';

export default function MasterInspector({ currentUser, onClose }: MasterInspectorProps) {
  const [activeTab, setActiveTab] = useState<TabType>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubUsers = onSnapshot(query(collection(db, 'users'), orderBy('createdAt', 'desc')), (s) => 
      setUsers(s.docs.map(d => ({ id: d.id, ...d.data() } as User)))
    );
    const unsubCats = onSnapshot(query(collection(db, 'categories'), orderBy('order', 'asc')), (s) => 
      setCategories(s.docs.map(d => ({ id: d.id, ...d.data() } as Category)))
    );
    const unsubHighs = onSnapshot(query(collection(db, 'highlights'), orderBy('createdAt', 'desc')), (s) => 
      setHighlights(s.docs.map(d => ({ id: d.id, ...d.data() } as Highlight)))
    );
    return () => { unsubUsers(); unsubCats(); unsubHighs(); };
  }, []);

  const handleDelete = async (type: TabType, id: string) => {
    if (!window.confirm('آیا از حذف دائمی این مورد از پایگاه داده اطمینان دارید؟ این عمل غیرقابل بازگشت است.')) return;
    
    setLoadingId(id);
    try {
      if (type === 'users') {
        await deleteEmployee(id);
      } else {
        await deleteDoc(doc(db, type, id));
      }
    } catch (err) {
      console.error(err);
      alert('خطا در حذف مورد');
    } finally {
      setLoadingId(null);
    }
  };

  const tabs = [
    { id: 'users', label: 'کاربران', icon: Users, count: users.length },
    { id: 'categories', label: 'دسته‌بندی‌ها', icon: Tag, count: categories.length },
    { id: 'highlights', label: 'هایلایت‌ها', icon: MessageSquare, count: highlights.length },
  ];

  const bulkCleanupUsers = async () => {
    const targets = users.filter(u => u.employeeId.toLowerCase() !== 'admin.sorena');
    if (targets.length === 0) {
      alert('کاربر دیگری برای حذف یافت نشد.');
      return;
    }
    
    if (window.confirm(`آیا از حذف تمام ${targets.length} کاربر (به جز خودتان) اطمینان دارید؟`)) {
      setLoadingId('bulk-cleanup');
      try {
        for (const u of targets) {
          await deleteEmployee(u.id);
        }
        alert('تمام کاربران با موفقیت حذف شدند.');
      } catch (err) {
        console.error(err);
        alert('خطا در پاکسازی دسته‌جمعی');
      } finally {
        setLoadingId(null);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="absolute inset-0 bg-warm-ink/40 backdrop-blur-md" />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 40 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        className="relative w-full max-w-5xl bg-white/60 backdrop-blur-2xl rounded-[40px] shadow-2xl flex flex-col h-[85vh] overflow-hidden border border-white/40"
      >
        {/* Header */}
        <div className="p-8 border-b border-white/20 bg-white/20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-editorial-ink/10 backdrop-blur-md border border-editorial-ink/20 rounded-2xl flex items-center justify-center shadow-lg rotate-3">
              <Database className="w-7 h-7 text-editorial-ink" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-editorial-ink leading-none">مرکز کنترل داده</h2>
              <p className="text-[10px] text-editorial-muted font-bold uppercase tracking-[0.3em] mt-2">Sorena Master Database Inspector</p>
            </div>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-white/40 rounded-3xl transition-all hover:rotate-90">
            <X className="w-8 h-8 text-warm-muted" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex px-8 gap-4 mt-6 items-center justify-between">
          <div className="flex gap-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-black transition-all border-2
                  ${activeTab === tab.id 
                    ? 'bg-editorial-ink text-white border-editorial-ink shadow-lg -translate-y-1' 
                    : 'bg-white/40 backdrop-blur-md text-warm-muted border-white/20 hover:bg-white/60'}`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white text-editorial-ink' : 'bg-warm-divider text-warm-ink'}`}>
                  {toPersianDigits(tab.count)}
                </span>
              </button>
            ))}
          </div>

          {activeTab === 'users' && users.length > 1 && (
            <button 
              onClick={bulkCleanupUsers}
              disabled={loadingId === 'bulk-cleanup'}
              className="flex items-center gap-2 px-6 py-4 bg-red-500/80 backdrop-blur-md text-white rounded-2xl font-black hover:bg-red-600 transition-all shadow-lg active:scale-95 disabled:opacity-50 border border-red-400/30"
            >
              {loadingId === 'bulk-cleanup' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
              <span>پاکسازی کامل کاربران</span>
            </button>
          )}
        </div>

        {/* Inspector List */}
        <div className="flex-1 overflow-y-auto p-8 no-scrollbar bg-transparent">
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {activeTab === 'users' && users.map(u => (
                <motion.div 
                  layout key={u.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="p-6 bg-white/40 backdrop-blur-md rounded-[32px] border border-white/20 flex items-center justify-between group hover:bg-white/60 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-white/80 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-white/40">{u.avatar}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-xl text-editorial-ink">{u.firstName} {u.lastName}</span>
                        {u.isAdmin && <span className="text-[10px] bg-soft-orange/20 text-soft-orange px-2 py-0.5 rounded-md font-black uppercase">Admin</span>}
                      </div>
                      <span className="text-sm font-bold text-editorial-muted font-mono uppercase tracking-widest">{u.employeeId}</span>
                    </div>
                  </div>
                  {u.id !== currentUser.id && (
                    <button 
                      onClick={() => handleDelete('users', u.id)}
                      disabled={loadingId === u.id}
                      className="p-4 bg-red-50/60 backdrop-blur-md text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm group-hover:scale-105 active:scale-95 border border-red-100/50"
                    >
                      {loadingId === u.id ? <Loader2 className="w-6 h-6 animate-spin" /> : <Trash2 className="w-6 h-6" />}
                    </button>
                  )}
                </motion.div>
              ))}

              {activeTab === 'categories' && categories.map(cat => (
                <motion.div 
                  layout key={cat.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="p-6 bg-white/40 backdrop-blur-md rounded-[32px] border border-white/20 flex items-center justify-between group hover:bg-white/60 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl shadow-inner rotate-3 border border-white/40" style={{ backgroundColor: cat.color === 'green' ? '#86EFAC' : cat.color === 'orange' ? '#FED7AA' : cat.color === 'blue' ? '#BAE6FD' : '#1C1917' }} />
                    <div>
                      <span className="font-black text-xl text-editorial-ink">{cat.name}</span>
                      <div className="flex gap-2 mt-1">
                        <span className="text-[10px] text-editorial-muted font-black uppercase tracking-wider">Order: {toPersianDigits(cat.order)}</span>
                        <span className="text-[10px] text-editorial-muted font-black uppercase tracking-wider">• Type: {cat.type}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete('categories', cat.id)}
                    disabled={loadingId === cat.id}
                    className="p-4 bg-red-50/60 backdrop-blur-md text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm group-hover:scale-105 active:scale-95 border border-red-100/50"
                  >
                    {loadingId === cat.id ? <Loader2 className="w-6 h-6 animate-spin" /> : <Trash2 className="w-6 h-6" />}
                  </button>
                </motion.div>
              ))}

              {activeTab === 'highlights' && highlights.map(h => (
                <motion.div 
                  layout key={h.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="p-6 bg-white/40 backdrop-blur-md rounded-[32px] border border-white/20 flex flex-col gap-4 group hover:bg-white/60 transition-all shadow-sm"
                >
                  <div className="flex items-start justify-between w-full">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/80 rounded-xl flex items-center justify-center text-2xl shadow-sm border border-white/40">👤</div>
                      <div>
                        <span className="font-black text-lg text-editorial-ink">{h.employeeName}</span>
                        <p className="text-xs text-editorial-muted font-bold">Category ID: {h.categoryId}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete('highlights', h.id)}
                      disabled={loadingId === h.id}
                      className="p-3 bg-red-50/40 backdrop-blur-md text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-100/30"
                    >
                      {loadingId === h.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-base text-editorial-body italic bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/40">«{h.title}»</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-6 bg-editorial-ink/90 backdrop-blur-md text-warm-surface flex items-center justify-center gap-3">
          <AlertCircle className="w-5 h-5 text-soft-gold" />
          <p className="text-xs font-black tracking-widest uppercase">Admin Oversight Mode Active • Sorena Systems</p>
        </div>
      </motion.div>
    </div>
  );
}
