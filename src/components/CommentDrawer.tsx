import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { Comment, User } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, Eye, Reply, X } from 'lucide-react';
import { getUserProfile, addXPToUser } from '../lib/auth-service';
import { XP_VALUES } from '../utils/progression';
import { toPersianDigits } from '../utils/jalali';

interface CommentDrawerProps {
  highlightId: string;
  highlightOwnerId: string;
}

const warmEmoji = ['🌸', '☀️', '🌿', '🍀', '🌻', '🦋'];

export default function CommentDrawer({ highlightId, highlightOwnerId }: CommentDrawerProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth.currentUser) {
      getUserProfile(auth.currentUser.uid).then(setCurrentUser);
    }
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, 'comments'), 
      where('highlightId', '==', highlightId),
      orderBy('createdAt', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Comment)));
    });
    return () => unsubscribe();
  }, [highlightId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || text.length > 140) return;
    setLoading(true);

    try {
      const randomEmoji = warmEmoji[Math.floor(Math.random() * warmEmoji.length)];
      await addDoc(collection(db, 'comments'), {
        highlightId,
        parentId: replyingTo?.id || null,
        authorId: auth.currentUser?.uid,
        authorName: `${currentUser?.firstName} ${currentUser?.lastName}`,
        text: text.trim(),
        anonymousEmoji: replyingTo ? '💬' : randomEmoji,
        createdAt: serverTimestamp()
      });
      setText('');
      setReplyingTo(null);
      
      // Update Highlight Owner Notification
      if (highlightOwnerId !== auth.currentUser?.uid) {
        await addDoc(collection(db, 'notifications'), {
          userId: highlightOwnerId,
          type: 'comment',
          title: 'دیدگاه جدید!',
          message: replyingTo 
            ? 'صاحب یکی از افتخارات به دیدگاه شما پاسخ داد.' 
            : 'یک همکار برای افتخار شما دیدگاه جدیدی ثبت کرد.',
          highlightId: highlightId,
          read: false,
          createdAt: serverTimestamp()
        });
      }

      // If it's a reply, notify the original commenter
      if (replyingTo && replyingTo.authorId !== auth.currentUser?.uid) {
        await addDoc(collection(db, 'notifications'), {
          userId: replyingTo.authorId,
          type: 'comment',
          title: 'پاسخ جدید!',
          message: 'صاحب افتخار به دیدگاه شما پاسخ داد.',
          highlightId: highlightId,
          read: false,
          createdAt: serverTimestamp()
        });
      }
      
      // Progression: Reward XP
      if (auth.currentUser) {
        await addXPToUser(auth.currentUser.uid, XP_VALUES.COMMENT_GIVEN);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteComment = async (id: string) => {
    await deleteDoc(doc(db, 'comments', id));
  };

  return (
    <motion.div 
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="overflow-hidden pt-6 border-t border-editorial-line bg-editorial-bg/30 -mx-5 px-5 pb-5 rounded-b-[20px]"
    >
      <div className="space-y-4 mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-editorial-muted">تیم درباره این افتخار می‌گوید...</p>

        
        {comments.length === 0 ? (
          <p className="text-sm text-editorial-muted/50 italic">هنوز نظری ثبت نشده...</p>
        ) : (
          <div className="space-y-3">
            {comments.filter(c => !c.parentId).map((comment) => {
              const replies = comments.filter(r => r.parentId === comment.id);
              const isHighlightOwner = auth.currentUser?.uid === highlightOwnerId;
              const isCommentAuthor = auth.currentUser?.uid === comment.authorId;

              return (
                <div key={comment.id} className="flex flex-col gap-2">
                  <div className="flex items-start justify-between group/comment">
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 mb-1 pl-2">
                          <span className="text-lg">{comment.anonymousEmoji}</span>
                          <span className="text-[10px] font-black text-editorial-muted uppercase tracking-tighter">
                            {isCommentAuthor ? 'همکار سورنا (شما)' : 'همکار ناشناس'}
                          </span>
                        </div>
                        <p className="text-sm text-editorial-ink leading-relaxed bg-editorial-surface px-4 py-2 rounded-2xl rounded-tr-none shadow-sm border border-editorial-line/30">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {isHighlightOwner && !isCommentAuthor && (
                        <button 
                          onClick={() => setReplyingTo(comment)}
                          className="p-1.5 text-editorial-muted hover:text-editorial-ink hover:bg-white rounded-lg transition-all"
                          title="پاسخ به این دیدگاه"
                        >
                          <Reply className="w-4 h-4" />
                        </button>
                      )}
                      {(currentUser?.isAdmin || isCommentAuthor) && (
                        <button 
                          onClick={() => {
                            if (confirm('آیا از حذف این دیدگاه مطمئن هستید؟')) {
                              deleteComment(comment.id);
                            }
                          }}
                          className="md:opacity-0 md:group-hover/comment:opacity-100 p-1.5 bg-red-50/50 md:bg-transparent text-red-400 hover:text-red-500 rounded-lg transition-all"
                          title="حذف دیدگاه"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Replies section */}
                  {replies.length > 0 && (
                    <div className="mr-8 space-y-2 border-r-2 border-editorial-line/20 pr-4 mt-1">
                      {replies.map(reply => (
                        <div key={reply.id} className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs">🎗️</span>
                            <span className="text-[9px] font-black text-editorial-ink bg-soft-gold/20 px-2 py-0.5 rounded-full">
                              پاسخ صاحب افتخار
                            </span>
                          </div>
                          <div className="flex items-start justify-between group/reply">
                            <p className="text-xs text-editorial-ink/80 leading-relaxed bg-editorial-surface/50 px-3 py-1.5 rounded-xl border border-editorial-line/20">
                              {reply.text}
                            </p>
                            {(currentUser?.isAdmin || reply.authorId === auth.currentUser?.uid) && (
                              <button 
                                onClick={() => deleteComment(reply.id)}
                                className="opacity-0 group-hover/reply:opacity-100 p-1 text-red-300 hover:text-red-500"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {currentUser?.isAdmin && (
                    <div className="mt-1 flex items-center gap-1 opacity-40 pr-8">
                      <Eye className="w-3 h-3" />
                      <span className="text-[8px] font-bold">{comment.authorName}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="relative">
        <AnimatePresence>
          {replyingTo && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-full mb-2 left-0 right-0 bg-editorial-ink text-editorial-surface p-3 rounded-2xl flex items-center justify-between text-xs font-bold shadow-xl"
            >
              <div className="flex items-center gap-2">
                <Reply className="w-3.5 h-3.5" />
                <span>در حال پاسخ به دیدگاه...</span>
              </div>
              <button type="button" onClick={() => setReplyingTo(null)} className="p-1 hover:bg-white/10 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={140}
          placeholder={replyingTo ? "پاسخ خود را بنویسید..." : "یه چیز خوب بنویس... (ناشناس می‌مونه)"}
          className="w-full bg-editorial-surface border border-editorial-line rounded-2xl p-4 pr-4 pl-12 text-sm outline-none focus:ring-1 focus:ring-editorial-ink transition-all resize-none h-20 placeholder:text-editorial-muted/40"
        />
        <div className="absolute left-3 bottom-3 flex items-center gap-2">
          <span className={`text-[10px] font-bold ${text.length > 130 ? 'text-red-500' : 'text-editorial-muted opacity-40'}`}>
            {toPersianDigits(140 - text.length)}
          </span>
          <button 
            type="submit"
            disabled={!text.trim() || loading}
            className="p-2 bg-editorial-ink text-editorial-surface rounded-xl hover:bg-opacity-80 active:scale-95 transition-all disabled:opacity-30"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </motion.div>
  );
}
