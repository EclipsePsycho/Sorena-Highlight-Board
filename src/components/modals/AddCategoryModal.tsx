import React, { useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, getDocs, limit } from 'firebase/firestore';
import { CategoryType, CategoryColor } from '../../types';
import { motion } from 'framer-motion';
import { X, Loader2, Tag } from 'lucide-react';

interface AddCategoryModalProps {
  onClose: () => void;
}

export default function AddCategoryModal({ onClose }: AddCategoryModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>(CategoryType.Performance);
  const [color, setColor] = useState<CategoryColor>(CategoryColor.Green);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);

    try {
      const q = query(collection(db, 'categories'), orderBy('order', 'desc'), limit(1));
      const snap = await getDocs(q);
      const nextOrder = snap.empty ? 1 : (snap.docs[0].data().order + 1);

      await addDoc(collection(db, 'categories'), {
        name: name.trim(),
        type,
        color,
        order: nextOrder,
        createdAt: serverTimestamp()
      });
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
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-warm-ink/40 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg bg-warm-surface rounded-[40px] shadow-2xl p-8"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-reverse space-x-3">
            <div className="w-10 h-10 bg-warm-divider rounded-2xl flex items-center justify-center">
              <Tag className="w-6 h-6 text-warm-ink" />
            </div>
            <h2 className="text-2xl font-black text-warm-ink">افزودن دسته‌بندی</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-warm-bg rounded-xl transition-all">
            <X className="w-6 h-6 text-warm-muted" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-warm-ink pr-2">نام دسته‌بندی</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثلا: خلاقیت در کار"
              required
              className="w-full h-14 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-warm-ink pr-2">نوع دسته‌بندی</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(CategoryType).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`h-12 rounded-xl text-xs font-bold transition-all ${type === t ? 'bg-warm-ink text-warm-surface' : 'bg-warm-bg text-warm-muted hover:bg-warm-divider'}`}
                >
                  {t === 'performance' ? 'عملکرد' : t === 'culture' ? 'فرهنگ' : t === 'system' ? 'سیستم' : 'تقدیر'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-warm-ink pr-2">انتخاب رنگ</label>
            <div className="flex space-x-reverse space-x-4 p-4 bg-warm-bg rounded-2xl">
              {Object.values(CategoryColor).map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-10 h-10 rounded-full border-4 transition-all ${color === c ? 'border-warm-ink scale-125 shadow-lg' : 'border-transparent'}`}
                  style={{ backgroundColor: c === 'green' ? '#86EFAC' : c === 'orange' ? '#FED7AA' : c === 'blue' ? '#BAE6FD' : '#1C1917' }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-warm-ink text-warm-surface rounded-2xl font-black text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:shadow-md transition-all flex items-center justify-center disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'ایجاد دسته‌بندی 🌿'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
