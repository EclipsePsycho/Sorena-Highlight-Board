import React, { useState, useEffect } from 'react';
import { User, Highlight, CategoryColor } from '../types';
import { MessageCircle, Trash2, Edit2, Loader2, Trophy } from 'lucide-react';
import { toPersianDigits } from '../utils/jalali';
import { motion, AnimatePresence } from 'framer-motion';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc, arrayUnion, arrayRemove, collection, query, where, onSnapshot, deleteDoc, getDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { addXPToUser } from '../lib/auth-service';
import { XP_VALUES, calculateLevel } from '../utils/progression';
import CommentDrawer from './CommentDrawer';

interface HighlightCardProps {
  key?: React.Key;
  highlight: Highlight;
  user: User;
  allUsers: User[];
  categoryColor: CategoryColor;
  style?: React.CSSProperties;
}

const reactionIcons = {
  fire: '🔥',
  handshake: '🤝',
  bulb: '💡',
  heart: '❤️'
};

export default function HighlightCard({ highlight, user, allUsers, categoryColor, style }: HighlightCardProps) {
  const [commentCount, setCommentCount] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [highlightAuthor, setHighlightAuthor] = useState<User | null>(null);

  useEffect(() => {
    // Fetch highlighted user's details for Level and Profile Pic
    getDoc(doc(db, 'users', highlight.userId)).then(snap => {
      if (snap.exists()) setHighlightAuthor(snap.data() as User);
    });
  }, [highlight.userId]);

  const authorLevel = highlightAuthor ? calculateLevel(highlightAuthor.xp || 0) : null;

  useEffect(() => {
    const createdAt = highlight.createdAt?.toMillis() || Date.now();
    if (Date.now() - createdAt < 60000) {
      setIsNew(true);
      const timer = setTimeout(() => setIsNew(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [highlight.id]);

  useEffect(() => {
    const q = query(collection(db, 'comments'), where('highlightId', '==', highlight.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCommentCount(snapshot.size);
    });
    return () => unsubscribe();
  }, [highlight.id]);

  const toggleReaction = async (type: keyof Highlight['reactions']) => {
    const uid = auth.currentUser?.uid;
    if (!uid || highlight.userId === uid) return;

    const ref = doc(db, 'highlights', highlight.id);
    const updates: any = {};
    const hasAlreadyReactedToThis = highlight.reactions[type].includes(uid);

    // Single reaction logic: if reacting to something, remove from ALL other types
    (Object.keys(reactionIcons) as Array<keyof Highlight['reactions']>).forEach(t => {
      if (t === type) {
        updates[`reactions.${t}`] = hasAlreadyReactedToThis ? arrayRemove(uid) : arrayUnion(uid);
      } else if (highlight.reactions[t].includes(uid)) {
        // If they had a reaction on another type, remove it
        updates[`reactions.${t}`] = arrayRemove(uid);
      }
    });

    await updateDoc(ref, updates);

    // Notification Logic
    if (!hasAlreadyReactedToThis && highlight.userId !== uid) {
      await addDoc(collection(db, 'notifications'), {
        userId: highlight.userId,
        type: 'reaction',
        title: 'واکنش جدید!',
        message: `یک همکار به افتخار «${highlight.title}» شما واکنش نشان داد.`,
        highlightId: highlight.id,
        read: false,
        createdAt: serverTimestamp()
      });
    }

    // Progression: Assign XP
    if (!hasAlreadyReactedToThis) {
      // Reward the person who reacted
      await addXPToUser(uid, XP_VALUES.REACTION_GIVEN);
      // Reward the person being highlighted
      if (highlight.userId !== uid) {
        await addXPToUser(highlight.userId, XP_VALUES.REACTION_RECEIVED);
      }
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'highlights', highlight.id));
    } catch (err) {
      console.error(err);
      setDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  const isMaster = user.employeeId.toLowerCase() === 'admin.sorena';

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`relative group editorial-card p-6 flex flex-col space-y-6 ${isNew ? 'animate-gold-pulse' : ''} bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all`} 
      style={style}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-black/5 overflow-hidden
            ${categoryColor === CategoryColor.Green ? 'bg-soft-green' : 
              categoryColor === CategoryColor.Orange ? 'bg-soft-orange' : 
              categoryColor === CategoryColor.Blue ? 'bg-soft-blue' : 'bg-soft-gold'}`}
          >
            {highlightAuthor?.profilePicURL ? (
              <img src={highlightAuthor.profilePicURL} referrerPolicy="no-referrer" alt="Avatar" className="w-full h-full object-cover" />
            ) : highlightAuthor?.avatar || '👤'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-black text-lg leading-tight text-editorial-ink">{highlight.employeeName}</h4>
              {authorLevel && (
                <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md ${authorLevel.color} text-white shadow-sm`} title={authorLevel.title}>
                  <Trophy className="w-2 h-2" />
                  <span className="text-[8px] font-black">{authorLevel.level}</span>
                </div>
              )}
            </div>
            {highlightAuthor?.bio ? (
              <p className="text-[10px] text-editorial-muted font-bold mt-1 line-clamp-1 max-w-[150px] italic">«{highlightAuthor.bio}»</p>
            ) : (
              <p className="text-xs text-editorial-muted font-bold mt-1 uppercase tracking-wider">{highlightAuthor?.department || 'Sorena Team Member'}</p>
            )}
          </div>
        </div>

        {isMaster && (
          <div className="flex items-center gap-2">
            {!showConfirmDelete ? (
              <button 
                onClick={() => setShowConfirmDelete(true)}
                className="p-3 text-red-200 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                title="حذف هایلایت"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                <button 
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-3 py-1.5 bg-red-500 text-white text-[10px] font-black rounded-lg shadow-md hover:bg-red-600 transition-all flex items-center"
                >
                  {deleting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'تایید حذف؟'}
                </button>
                <button 
                  onClick={() => setShowConfirmDelete(false)}
                  className="px-2 py-1.5 text-[10px] font-bold text-warm-muted hover:text-warm-ink"
                >
                  لغو
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 space-y-2">
        <p className="text-base leading-relaxed text-editorial-body font-black italic">
          «{highlight.title}»
        </p>
        {highlight.description && (
          <p className="text-xs text-editorial-body/70 leading-relaxed line-clamp-3">
            {highlight.description}
          </p>
        )}
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-editorial-bg">
        <div className="flex gap-2.5">
          {(Object.keys(reactionIcons) as Array<keyof Highlight['reactions']>).map((type) => {
            const count = highlight.reactions[type].length;
            const active = auth.currentUser && highlight.reactions[type].includes(auth.currentUser.uid);
            const isOwnHighlight = auth.currentUser?.uid === highlight.userId;
            return (
              <button
                key={type}
                onClick={() => toggleReaction(type)}
                disabled={isOwnHighlight}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all border relative group/btn
                  ${active 
                    ? 'bg-editorial-ink text-editorial-surface border-editorial-ink shadow-md scale-105' 
                    : isOwnHighlight 
                      ? 'bg-warm-bg/20 border-warm-divider/10 text-editorial-ink/30 cursor-not-allowed grayscale'
                      : 'bg-warm-bg/50 border-warm-divider/30 text-editorial-ink hover:bg-warm-bg hover:scale-105 active:scale-95'}`}
              >
                <span className="text-base">{reactionIcons[type]}</span>
                {count > 0 && <span className="text-[11px] font-black">{toPersianDigits(count)}</span>}
                
                {/* Who Reacted Tooltip */}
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
              </button>
            );
          })}
        </div>

        <button 
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 p-2 rounded-xl transition-all
            ${showComments ? 'bg-editorial-ink text-editorial-surface shadow-lg' : 'text-editorial-muted hover:bg-warm-bg'}`}
        >
          <MessageCircle className="w-5 h-5" />
          {commentCount > 0 && <span className="text-xs font-black">{toPersianDigits(commentCount)}</span>}
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <CommentDrawer 
              highlightId={highlight.id} 
              highlightOwnerId={highlight.userId} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

