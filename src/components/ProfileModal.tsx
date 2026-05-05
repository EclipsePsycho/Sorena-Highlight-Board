import React, { useState } from 'react';
import { User } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Lock, ChevronLeft, Trophy, Loader2, User as UserIcon } from 'lucide-react';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { changeUserPassword } from '../lib/auth-service';
import { calculateLevel, getXPProgress, LEVELS } from '../utils/progression';
import { toPersianDigits } from '../utils/jalali';
import { storage } from '../lib/firebase';
import MyHistory from './MyHistory';

interface ProfileModalProps {
  user: User;
  onClose: () => void;
}

const emojiOptions = ['🚀', '⚡', '🦁', '🌟', '🎯', '🔥', '🌊', '🦅', '🌸', '🎨', '🏆', '💎', '🌙', '⭐', '🦊', '🌺', '🎭', '🌈', '🦋', '🍀', '🌻', '🎸', '🏄', '🦄'];

export default function ProfileModal({ user, onClose }: ProfileModalProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'history'>('profile');
  const [avatar, setAvatar] = useState(user.avatar);
  const [bio, setBio] = useState(user.bio || '');
  const [department, setDepartment] = useState(user.department || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [picLoading, setPicLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const currentLevel = calculateLevel(user.xp || 0);
  const progress = getXPProgress(user.xp || 0);
  const nextLevel = LEVELS.find(l => l.level === currentLevel.level + 1);

  const handleUpdateProfile = async () => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.id), { 
        avatar,
        bio: currentLevel.level >= 2 ? bio : user.bio || '',
        department: department.trim()
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || currentLevel.level < 3) return;

    setPicLoading(true);
    try {
      // Client-side resizing and optimization to store in Firestore as Base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 200;
          const MAX_HEIGHT = 200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Get small optimized base64 string
          const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          
          await updateDoc(doc(db, 'users', user.id), { profilePicURL: optimizedBase64 });
          setSuccess(true);
          setTimeout(() => setSuccess(false), 2000);
          setPicLoading(false);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      alert('خطا در پردازش تصویر');
      setPicLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (password !== confirmPassword || !password) return;
    setLoading(true);
    try {
      await changeUserPassword(password);
      setPassword('');
      setConfirmPassword('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'خطا در تغییر رمز عبور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="absolute inset-0 bg-warm-ink/40 backdrop-blur-sm" />
      
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative w-full max-w-2xl bg-warm-surface rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex border-b border-warm-divider">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-6 font-black text-lg transition-all ${activeTab === 'profile' ? 'text-warm-ink border-b-4 border-warm-ink bg-warm-bg/30' : 'text-warm-muted hover:bg-warm-bg/10'}`}
          >
            تنظیمات حساب
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-6 font-black text-lg transition-all ${activeTab === 'history' ? 'text-warm-ink border-b-4 border-warm-ink bg-warm-bg/30' : 'text-warm-muted hover:bg-warm-bg/10'}`}
          >
            تابلوی افتخار من
          </button>
          <button onClick={onClose} className="px-6 hover:bg-warm-bg transition-colors">
            <X className="w-6 h-6 text-warm-muted" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
          {activeTab === 'profile' ? (
            <div className="space-y-12">
              {/* Gamification Stats */}
              <section className="bg-editorial-ink rounded-3xl p-8 text-warm-surface relative overflow-hidden group shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-1000" />
                
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <div className={`w-20 h-20 rounded-[28px] ${currentLevel.color} flex items-center justify-center text-4xl shadow-lg border-2 border-white/20 overflow-hidden`}>
                        {user.profilePicURL ? (
                          <img src={user.profilePicURL} referrerPolicy="no-referrer" alt="Profile" className="w-full h-full object-cover" />
                        ) : avatar}
                      </div>
                      <div className="absolute -bottom-2 -right-2 bg-soft-gold text-editorial-ink w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shadow-md border-2 border-editorial-ink">
                        {currentLevel.level}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-black">{currentLevel.title}</h3>
                      <p className="text-[10px] text-white/50 font-bold uppercase tracking-[0.2em] mt-1">Sorena Level Progression</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-soft-gold">{toPersianDigits(user.xp || 0)}</p>
                    <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest">Total XP</p>
                  </div>
                </div>

                <div className="mt-8 space-y-2 relative z-10">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-white/60">
                    <span>Next Level: {nextLevel?.title || 'Legend'}</span>
                    <span>{toPersianDigits(Math.round(progress))}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className={`h-full ${currentLevel.color} shadow-[0_0_20px_rgba(255,255,255,0.2)]`}
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2 relative z-10">
                  {currentLevel.unlocks.map(u => (
                    <span key={u} className="text-[9px] font-black bg-white/10 border border-white/10 px-3 py-1.5 rounded-full text-white/80 uppercase">
                      ✓ {u}
                    </span>
                  ))}
                  {nextLevel && (
                    <span className="text-[9px] font-black bg-black/40 border border-white/5 px-3 py-1.5 rounded-full text-white/40 uppercase">
                      🔒 Unlock: {nextLevel.unlocks[0]}
                    </span>
                  )}
                </div>
              </section>

              {/* Identity Section */}
              <section className="space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-warm-ink">پروفایل شخصی</h3>
                    <p className="text-sm text-warm-muted tracking-tight">ظاهر و بیوگرافی خود را شخصی‌سازی کنید</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Avatar Picker */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-warm-muted uppercase tracking-widest px-2">انتخاب اموجی</label>
                    <div className="grid grid-cols-6 gap-2">
                      {emojiOptions.map(e => (
                        <button
                          key={e}
                          onClick={() => setAvatar(e)}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all hover:scale-110 ${avatar === e && !user.profilePicURL ? 'bg-editorial-ink text-white shadow-lg' : 'bg-warm-bg'}`}
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                    
                    <div className="pt-4 space-y-2">
                       <label className="text-[10px] font-black text-warm-muted uppercase tracking-widest px-2">واحد / دپارتمان</label>
                       <input 
                         type="text"
                         value={department}
                         onChange={(e) => setDepartment(e.target.value)}
                         placeholder="مثلا: مارکتینگ، فنی..."
                         className="w-full h-12 bg-warm-bg border-0 rounded-2xl px-4 text-sm outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                       />
                    </div>
                  </div>

                  {/* Bio Selector */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-warm-muted uppercase tracking-widest px-2 flex justify-between">
                      <span>درباره من</span>
                      {currentLevel.level < 2 && (
                        <span className="flex items-center gap-1 text-soft-orange">
                          <Lock className="w-2.5 h-2.5" /> قفل شده (نیاز به سطح ۲)
                        </span>
                      )}
                    </label>
                    <textarea 
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      disabled={currentLevel.level < 2}
                      placeholder={currentLevel.level < 2 ? "برای باز کردن این قابلیت به سطح ۲ برسید..." : "کمی درباره خودتان بنویسید..."}
                      className="w-full h-28 bg-warm-bg border-0 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-warm-ink transition-all resize-none disabled:opacity-50"
                    />
                  </div>
                </div>

                {/* Profile Pic Upload - Level 3 Unlock */}
                <div className="bg-warm-bg/50 rounded-3xl p-6 border border-warm-divider/40">
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-inner border border-warm-divider/20 text-warm-muted">
                        {picLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserIcon className="w-6 h-6" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-warm-ink">تصویر پروفایل واقعی</h4>
                        <p className="text-[10px] text-warm-muted">بارگذاری فایل تصویری مستقیم از کامپیوتر</p>
                      </div>
                    </div>
                    {currentLevel.level >= 3 ? (
                      <label className="cursor-pointer px-6 py-2.5 bg-white border border-warm-divider rounded-xl font-bold text-xs hover:bg-warm-bg transition-colors shadow-sm active:scale-95">
                        <span>انتخاب فایل</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                      </label>
                    ) : (
                      <div className="px-6 py-2.5 bg-black/5 text-warm-muted rounded-xl font-bold text-[10px] flex items-center gap-2 grayscale">
                        <Lock className="w-3 h-3" /> نیاز به سطح ۳
                      </div>
                    )}
                  </div>
                </div>

                <button 
                  onClick={handleUpdateProfile}
                  disabled={loading || (avatar === user.avatar && bio === (user.bio || '') && department === (user.department || ''))}
                  className="w-full h-14 bg-editorial-ink text-warm-surface rounded-[24px] font-black text-lg flex items-center justify-center space-x-reverse space-x-2 shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-30"
                >
                  {success ? <Check className="w-6 h-6" /> : 'بروزرسانی پروفایل'}
                </button>
              </section>

              <div className="h-[1px] bg-warm-divider opacity-50" />

              <section className="space-y-6 pb-4">
                <div className="flex items-center space-x-reverse space-x-3">
                  <Lock className="w-5 h-5 text-warm-muted" />
                  <h3 className="text-xl font-bold text-warm-ink">تغییر رمز عبور</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="password"
                    placeholder="رمز عبور جدید"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                  />
                  <input
                    type="password"
                    placeholder="تکرار رمز عبور"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-12 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                  />
                </div>
                <button 
                  onClick={handleUpdatePassword}
                  disabled={loading || !password || password !== confirmPassword}
                  className="w-full h-12 bg-warm-muted text-warm-surface rounded-2xl font-bold flex items-center justify-center space-x-reverse space-x-2 disabled:opacity-30"
                >
                  {loading ? <div className="w-5 h-5 border-2 border-warm-surface border-t-transparent animate-spin rounded-full" /> : 
                   success ? <Check className="w-5 h-5" /> : 'تغییر رمز عبور'}
                </button>
              </section>
            </div>
          ) : (
            <MyHistory userId={user.id} />
          )}
        </div>
      </motion.div>
    </div>
  );
}
