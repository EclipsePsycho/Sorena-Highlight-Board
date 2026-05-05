import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Highlight, CategoryColor } from '../types';
import { toPersianDigits, formatJalali } from '../utils/jalali';
import { Trophy } from 'lucide-react';

export default function MyHistory({ userId }: { userId: string }) {
  const [highlights, setHighlights] = useState<Highlight[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'highlights'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHighlights(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Highlight)));
    });
    return () => unsubscribe();
  }, [userId]);

  if (highlights.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">🏆</div>
        <p className="text-warm-muted font-medium">هنوز افتخاری ثبت نشده — به زودی!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-reverse space-x-3 mb-8">
        <Trophy className="w-6 h-6 text-soft-gold" />
        <h3 className="text-2xl font-black text-warm-ink">دستاوردهای من</h3>
      </div>

      <div className="space-y-4">
        {highlights.map((h) => (
          <div key={h.id} className="bg-warm-bg/50 p-6 rounded-3xl border border-warm-divider/40 flex items-start space-x-reverse space-x-6">
            <div className="flex flex-col items-center">
              <span className="text-xs font-black text-warm-muted uppercase tracking-tighter">
                {toPersianDigits(formatJalali(h.createdAt?.toMillis() || Date.now(), 'MMM'))}
              </span>
              <span className="text-2xl font-black text-warm-ink">
                {toPersianDigits(formatJalali(h.createdAt?.toMillis() || Date.now(), 'dd'))}
              </span>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center space-x-reverse space-x-2 mb-1">
                <div className={`w-2 h-2 rounded-full bg-warm-ink opacity-30`} />
                <h4 className="text-lg font-bold text-warm-ink leading-snug">{h.title}</h4>
              </div>
              <div className="flex items-center space-x-reverse space-x-4 pr-4">
                 <div className="flex items-center space-x-reverse space-x-1 opacity-60">
                    <span>❤️</span>
                    <span className="text-xs font-bold">{toPersianDigits(h.reactions.heart.length)}</span>
                 </div>
                 <div className="flex items-center space-x-reverse space-x-1 opacity-60">
                    <span>🔥</span>
                    <span className="text-xs font-bold">{toPersianDigits(h.reactions.fire.length)}</span>
                 </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
