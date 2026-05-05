import React, { useState, useEffect } from 'react';
import { User, Highlight } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { toPersianDigits } from '../utils/jalali';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import CommentDrawer from './CommentDrawer';

interface SpotlightBannerProps {
  highlight: Highlight;
  allUsers: User[];
}

export default function SpotlightBanner({ highlight, allUsers }: SpotlightBannerProps) {
  const [commentCount, setCommentCount] = useState(0);
  const [showComments, setShowComments] = useState(false);

  const highlightAuthor = allUsers.find(u => u.id === highlight.userId);

  useEffect(() => {
    const q = query(collection(db, 'comments'), where('highlightId', '==', highlight.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCommentCount(snapshot.size);
    });
    return () => unsubscribe();
  }, [highlight.id]);

  return (
    <div className="mb-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="editorial-spotlight p-6 transform rotate-[-0.5deg] flex flex-col md:flex-row items-center gap-8 relative z-10"
      >
        <div className="absolute -top-4 -right-4 bg-soft-gold text-editorial-ink px-4 py-1 rounded-full text-xs font-bold shadow-md">
          ✨ ستاره این هفته
        </div>

        <div className="w-32 h-32 rounded-full bg-soft-orange border-4 border-white flex items-center justify-center text-6xl shadow-inner flex-shrink-0">
          {highlight.spotlightEmoji || '🏆'}
        </div>

        <div className="flex-1 w-full">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-start mb-2 gap-2">
            <h2 className="text-3xl font-bold text-editorial-ink">{highlight.employeeName}</h2>
            <span className="bg-soft-green text-editorial-ink px-3 py-1 rounded-full text-xs font-medium">
              {highlightAuthor?.department || 'عملکرد عالی'}
            </span>
          </div>
          
          <div className="mb-4 text-center md:text-right">
            <p className="text-xl font-black text-editorial-ink">«{highlight.title}»</p>
            {highlight.description && (
              <p className="text-sm text-editorial-body/80 mt-1">{highlight.description}</p>
            )}
          </div>

          <div className="flex gap-4 items-center justify-center md:justify-start">
            {[
              { type: 'fire' as const, emoji: '🔥' },
              { type: 'handshake' as const, emoji: '🤝' },
              { type: 'bulb' as const, emoji: '💡' },
              { type: 'heart' as const, emoji: '❤️' }
            ].map(({ type, emoji }) => {
              const count = highlight.reactions[type].length;
              return (
                <div key={type} className="flex items-center gap-1.5 bg-editorial-bg px-3 py-1.5 rounded-full border border-editorial-line cursor-default font-bold relative group/btn">
                  <span className="text-lg">{emoji}</span>
                  <span className="text-sm">{toPersianDigits(count)}</span>
                  
                  {/* Tooltip */}
                  {count > 0 && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[200px] bg-editorial-ink text-white text-[9px] py-2 px-3 rounded-xl opacity-0 invisible group-hover/btn:opacity-100 group-hover/btn:visible transition-all z-20 shadow-xl pointer-events-none">
                      <p className="font-black mb-1 opacity-50 border-b border-white/10 pb-1">چه کسی واکنش نشان داد؟</p>
                      <div className="flex flex-wrap gap-1">
                        {highlight.reactions[type].map(uid => {
                          const reactor = allUsers.find(u => u.id === uid);
                          return reactor ? (
                            <span key={uid} className="bg-white/10 px-1.5 py-0.5 rounded-md">
                              {reactor.firstName} {reactor.lastName}
                            </span>
                          ) : null;
                        })}
                      </div>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-editorial-ink" />
                    </div>
                  )}
                </div>
              );
            })}
            
            <button 
              onClick={() => setShowComments(!showComments)}
              className={`mr-auto flex items-center gap-2 px-3 md:px-4 py-1.5 rounded-full border transition-all font-bold text-xs md:text-sm
                ${showComments ? 'bg-editorial-ink text-white border-editorial-ink' : 'text-editorial-muted border-editorial-line hover:bg-white'}`}
            >
              <span>💬 <span className="hidden md:inline">مشاهده</span> دیدگاه‌ها</span>
              {commentCount > 0 && <span className="bg-soft-gold text-editorial-ink px-1.5 py-px rounded-md text-[10px]">{toPersianDigits(commentCount)}</span>}
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 bg-white/60 backdrop-blur-md rounded-[32px] p-6 shadow-xl border border-white/40"
          >
            <CommentDrawer 
              highlightId={highlight.id} 
              highlightOwnerId={highlight.userId} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

