/**
 * Level & XP Definitions for Sorena Board
 */

export interface LevelConfig {
  level: number;
  xpRequired: number;
  title: string;
  color: string;
  unlocks: string[];
}

export const LEVELS: LevelConfig[] = [
  { 
    level: 1, 
    xpRequired: 0, 
    title: 'تلاشگر', 
    color: 'bg-warm-muted',
    unlocks: ['دسترسی پایه', 'استفاده از اموجی'] 
  },
  { 
    level: 2, 
    xpRequired: 500, 
    title: 'همکار طلایی', 
    color: 'bg-soft-gold',
    unlocks: ['بیوگرافی اختصاصی'] 
  },
  { 
    level: 3, 
    xpRequired: 1500, 
    title: 'پیشرو', 
    color: 'bg-soft-blue',
    unlocks: ['تصویر پروفایل شخصی'] 
  },
  { 
    level: 4, 
    xpRequired: 3000, 
    title: 'سفیر فرهنگ', 
    color: 'bg-soft-green',
    unlocks: ['نشان‌های افتخار'] 
  },
  { 
    level: 5, 
    xpRequired: 5500, 
    title: 'اسطوره', 
    color: 'bg-editorial-ink',
    unlocks: ['تم‌های اختصاصی کارت'] 
  },
  { 
    level: 6, 
    xpRequired: 9000, 
    title: 'ارشد تیم', 
    color: 'bg-purple-600',
    unlocks: ['نشان متمایز کننده'] 
  },
  { 
    level: 7, 
    xpRequired: 13500, 
    title: 'فرهنگ‌ساز', 
    color: 'bg-indigo-600',
    unlocks: ['واکنش‌های ویژه'] 
  },
  { 
    level: 8, 
    xpRequired: 19000, 
    title: 'خبره سورنا', 
    color: 'bg-pink-600',
    unlocks: ['پنل مدیریت پیشرفته'] 
  },
  { 
    level: 9, 
    xpRequired: 26000, 
    title: 'نگهبان خرد', 
    color: 'bg-cyan-600',
    unlocks: ['مدال پلاتینیوم'] 
  },
  { 
    level: 10, 
    xpRequired: 35000, 
    title: 'بنیان‌گذار معنوی', 
    color: 'bg-gradient-to-r from-soft-gold to-soft-orange',
    unlocks: ['سطح نهایی دسترسی', 'تاج طلایی'] 
  }
];

export function calculateLevel(xp: number): LevelConfig {
  let currentLevel = LEVELS[0];
  for (const config of LEVELS) {
    if (xp >= config.xpRequired) {
      currentLevel = config;
    } else {
      break;
    }
  }
  return currentLevel;
}

export function getNextLevel(xp: number): LevelConfig | null {
  const current = calculateLevel(xp);
  const next = LEVELS.find(l => l.level === current.level + 1);
  return next || null;
}

export function getXPProgress(xp: number): number {
  const current = calculateLevel(xp);
  const next = getNextLevel(xp);
  
  if (!next) return 100;
  
  const range = next.xpRequired - current.xpRequired;
  const progressInRange = xp - current.xpRequired;
  return Math.min(100, Math.max(0, (progressInRange / range) * 100));
}

export const XP_VALUES = {
  HIGHLIGHT_RECEIVED: 100,
  REACTION_RECEIVED: 10,
  REACTION_GIVEN: 2,
  COMMENT_GIVEN: 5
};
