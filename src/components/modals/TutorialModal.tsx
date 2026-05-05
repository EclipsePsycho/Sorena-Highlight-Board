import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, MessageCircle, Heart, Star, Sparkles, Target, Zap } from 'lucide-react';
import { toPersianDigits } from '../../utils/jalali';
import { XP_VALUES, LEVELS } from '../../utils/progression';

interface TutorialModalProps {
  onClose: () => void;
}

export default function TutorialModal({ onClose }: TutorialModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-editorial-ink/40 backdrop-blur-md" dir="rtl">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-2xl rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-8 border-b border-editorial-line/20 flex items-center justify-between bg-warm-bg/30">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-editorial-ink rounded-2xl flex items-center justify-center text-warm-surface shadow-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-editorial-ink">راهنمای پلتفرم سورنا</h2>
              <p className="text-xs text-editorial-muted font-bold uppercase tracking-widest">همه چیز درباره تابلوی افتخارات</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-warm-bg rounded-2xl transition-all">
            <X className="w-6 h-6 text-editorial-ink" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
          {/* Section 1: What is it? */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-editorial-ink">
              <Target className="w-5 h-5" />
              <h3 className="text-lg font-black">هدف پلتفرم چیست؟</h3>
            </div>
            <p className="text-editorial-body leading-relaxed text-sm">
              Sorena Highlight Board فضایی برای تقدیر از همکاران و ثبت لحظات درخشان تیم است. 
              ما در اینجا دستاوردهای فنی، فرهنگی و خلاقانه یکدیگر را جشن می‌گیریم تا انگیزه‌ای باشد برای پیشرفت مداوم کل تیم.
            </p>
          </section>

          {/* Section 2: XP System */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-editorial-ink">
              <Zap className="w-5 h-5" />
              <h3 className="text-lg font-black">سیستم تجربه (XP) و سطح‌بندی</h3>
            </div>
            <p className="text-editorial-body leading-relaxed text-sm mb-6">
              هر فعالیتی در این پلتفرم برای شما امتیاز تجربه (XP) به همراه دارد. با افزایش امتیاز، سطح (Level) شما بالا می‌رود و قابلیت‌های جدیدی باز می‌شود.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-warm-bg/50 p-4 rounded-2xl border border-warm-divider/20 flex items-center gap-4">
                <div className="w-10 h-10 bg-soft-green/20 text-soft-green rounded-xl flex items-center justify-center font-bold">+{toPersianDigits(XP_VALUES.HIGHLIGHT_RECEIVED)}</div>
                <div className="text-xs font-bold text-editorial-ink">دریافت هایلایت جدید</div>
              </div>
              <div className="bg-warm-bg/50 p-4 rounded-2xl border border-warm-divider/20 flex items-center gap-4">
                <div className="w-10 h-10 bg-soft-orange/20 text-soft-orange rounded-xl flex items-center justify-center font-bold">+{toPersianDigits(XP_VALUES.REACTION_RECEIVED)}</div>
                <div className="text-xs font-bold text-editorial-ink">دریافت واکنش از همکاران</div>
              </div>
              <div className="bg-warm-bg/50 p-4 rounded-2xl border border-warm-divider/20 flex items-center gap-4">
                <div className="w-10 h-10 bg-soft-blue/20 text-soft-blue rounded-xl flex items-center justify-center font-bold">+{toPersianDigits(XP_VALUES.REACTION_GIVEN)}</div>
                <div className="text-xs font-bold text-editorial-ink">ثبت واکنش برای دیگران</div>
              </div>
              <div className="bg-warm-bg/50 p-4 rounded-2xl border border-warm-divider/20 flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-500/20 text-indigo-500 rounded-xl flex items-center justify-center font-bold">+{toPersianDigits(XP_VALUES.COMMENT_GIVEN)}</div>
                <div className="text-xs font-bold text-editorial-ink">ثبت دیدگاه روی افتخارات</div>
              </div>
            </div>
          </section>

          {/* Section 3: Levels & Rewards */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 text-editorial-ink">
              <Trophy className="w-5 h-5" />
              <h3 className="text-lg font-black">سطوح و پاداش‌ها</h3>
            </div>
            <div className="space-y-3">
              {LEVELS.slice(0, 5).map((l) => (
                <div key={l.level} className="flex items-center justify-between p-4 bg-editorial-surface border border-editorial-line rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-lg ${l.color} text-white font-black text-[10px]`}>Lvl {toPersianDigits(l.level)}</span>
                    <span className="font-bold text-sm text-editorial-ink">{l.title}</span>
                  </div>
                  <div className="text-[10px] text-editorial-muted font-bold flex gap-2">
                    {l.unlocks.map((u, i) => (
                      <span key={i} className="bg-warm-bg px-2 py-1 rounded-md">🔓 {u}</span>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-center text-[10px] text-editorial-muted font-bold py-2">و سطوح بالاتر تا سطح ۱۰...</p>
            </div>
          </section>

          {/* Section 4: Rules */}
          <section className="bg-editorial-ink text-warm-surface p-6 rounded-[24px] shadow-inner space-y-4">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-soft-gold" />
              <h3 className="text-lg font-black">قوانین بازی</h3>
            </div>
            <ul className="text-xs space-y-3 opacity-90 leading-loose list-disc list-inside">
              <li>دیدگاه‌های شما به صورت ناشناس ثبت می‌شوند تا صمیمیت بیشتری ایجاد شود.</li>
              <li>شما نمی‌توانید به هایلایت‌های خودتان واکنش نشان دهید (سیستم ضد تقلب).</li>
              <li>ادمین‌ها می‌توانند محتواهای نامناسب را مدیریت کنند.</li>
              <li>دریافت واکنش از همکاران ارزشمندترین راه برای کسب XP است.</li>
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="p-8 bg-warm-bg/30 border-t border-editorial-line/20">
          <button
            onClick={onClose}
            className="w-full py-4 bg-editorial-ink text-warm-surface rounded-2xl font-black text-lg shadow-xl hover:-translate-y-1 transition-all active:translate-y-0"
          >
            فهمیدم، بزن بریم!
          </button>
        </div>
      </motion.div>
    </div>
  );
}
