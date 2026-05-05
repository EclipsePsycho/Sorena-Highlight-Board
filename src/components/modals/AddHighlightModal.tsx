import React, { useState, useEffect } from 'react';
import { db, auth } from '../../lib/firebase';
import { collection, query, getDocs, addDoc, serverTimestamp, updateDoc, doc, where, getDoc } from 'firebase/firestore';
import { User, Category, Highlight } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Sparkles, Check } from 'lucide-react';
import { addXPToUser } from '../../lib/auth-service';
import { XP_VALUES } from '../../utils/progression';

interface AddHighlightModalProps {
  categoryId: string;
  onClose: () => void;
}

export default function AddHighlightModal({ categoryId, onClose }: AddHighlightModalProps) {
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSpotlight, setIsSpotlight] = useState(false);
  const [spotlightEmoji, setSpotlightEmoji] = useState('🏆');
  const [loading, setLoading] = useState(false);

  const spotlightEmojis = ['🏆', '🥇', '🥈', '🥉', '💎', '🎯', '🚀', '🌟', '💼', '👩‍💻', '👨‍💻', '📈', '🤝'];

  useEffect(() => {
    getDocs(collection(db, 'users')).then(snapshot => {
      setEmployees(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as User)));
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmpId || !title.trim()) return;
    setLoading(true);

    try {
      const emp = employees.find(e => e.id === selectedEmpId);
      
      // If spotlight, remove previous spotlights
      if (isSpotlight) {
        const q = query(collection(db, 'highlights'), where('isSpotlight', '==', true));
        const prevSpotlights = await getDocs(q);
        for (const d of prevSpotlights.docs) {
          await updateDoc(doc(db, 'highlights', d.id), { isSpotlight: false });
        }
      }

      const highlightRef = await addDoc(collection(db, 'highlights'), {
        title: title.trim(),
        description: description.trim(),
        employeeName: `${emp?.firstName} ${emp?.lastName}`,
        userId: selectedEmpId,
        categoryId,
        createdAt: serverTimestamp(),
        isSpotlight,
        spotlightEmoji: isSpotlight ? spotlightEmoji : null,
        reactions: { fire: [], handshake: [], bulb: [], heart: [] }
      });

      // Create Notification for the recipient
      await addDoc(collection(db, 'notifications'), {
        userId: selectedEmpId,
        type: 'highlight',
        title: 'یک افتخار جدید برای شما!',
        message: `همکار شما برایتان افتخار «${title.trim()}» را ثبت کرد.`,
        highlightId: highlightRef.id,
        read: false,
        createdAt: serverTimestamp()
      });

      // Progression: Reward XP to recipient
      await addXPToUser(selectedEmpId, XP_VALUES.HIGHLIGHT_RECEIVED);

      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-warm-ink/40 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg bg-warm-surface rounded-[40px] shadow-2xl overflow-hidden p-8"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-reverse space-x-3">
            <div className="w-10 h-10 bg-soft-gold rounded-2xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-warm-ink" />
            </div>
            <h2 className="text-2xl font-black text-warm-ink">ثبت در تابلو</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-warm-bg rounded-xl transition-all">
            <X className="w-6 h-6 text-warm-muted" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-warm-ink pr-2">انتخاب همکار</label>
            <select
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              required
              className="w-full h-14 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-soft-gold transition-all appearance-none cursor-pointer"
            >
              <option value="">یک نفر را انتخاب کنید...</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.avatar} {emp.firstName} {emp.lastName}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-warm-ink pr-2">عنوان افتخار</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلا: پایان موفقیت‌آمیز پروژه آلفا"
              required
              className="w-full h-14 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-soft-gold transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-warm-ink pr-2">توضیحات (اختیاری)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="جزئیات بیشتری درباره این موفقیت بنویسید..."
              className="w-full h-24 bg-warm-bg border-0 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-soft-gold transition-all resize-none"
            />
          </div>

          <label className="flex items-center space-x-reverse space-x-4 cursor-pointer p-4 bg-warm-bg/50 rounded-2xl hover:bg-warm-bg transition-colors">
            <div className="relative">
              <input
                type="checkbox"
                checked={isSpotlight}
                onChange={(e) => setIsSpotlight(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-12 h-6 bg-warm-divider rounded-full peer peer-checked:bg-soft-gold transition-all" />
              <div className="absolute left-1 top-1 w-4 h-4 bg-warm-surface rounded-full peer-checked:translate-x-6 transition-all" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-warm-ink">ستاره این هفته؟</span>
              <span className="text-[10px] text-warm-muted">در بالای تابلو قرار خواهد گرفت</span>
            </div>
          </label>

          <AnimatePresence>
            {isSpotlight && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-4 pt-2 overflow-hidden"
              >
                <label className="text-xs font-black text-warm-muted uppercase tracking-widest block pr-2">انتخاب نشان افتخار</label>
                <div className="grid grid-cols-7 gap-2">
                  {spotlightEmojis.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setSpotlightEmoji(emoji)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${spotlightEmoji === emoji ? 'bg-soft-gold shadow-lg scale-110' : 'bg-warm-bg hover:bg-warm-divider'}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-warm-ink text-warm-surface rounded-2xl font-black text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:shadow-md transition-all flex items-center justify-center disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'ثبت در تابلوی افتخار ✨'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
