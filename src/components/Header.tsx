import React from 'react';
import { User } from '../types';
import { getTodayJalali, toPersianDigits } from '../utils/jalali';
import { LogOut, Settings, User as UserIcon, Calendar, Clock, Trophy } from 'lucide-react';
import { logout } from '../lib/auth-service';
import { useState, useEffect } from 'react';
import { calculateLevel, getXPProgress } from '../utils/progression';

interface HeaderProps {
  user: User;
  onProfileClick: () => void;
}

export default function Header({ user, onProfileClick }: HeaderProps) {
  const [time, setTime] = useState(new Date());
  
  const currentXP = user.xp || 0;
  const levelData = calculateLevel(currentXP);
  const progress = getXPProgress(currentXP);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateStr = getTodayJalali();
  const timeStr = toPersianDigits(time.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }));

  return (
    <header className="h-28 sticky top-0 z-40 bg-editorial-bg/80 backdrop-blur-md flex items-center px-4 md:px-8 max-w-7xl mx-auto w-full justify-between border-b border-warm-divider/30">
      <div className="flex items-center gap-5">
        <div className="bg-soft-gold w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md rotate-3 hover:rotate-0 transition-transform">🌟</div>
        <div>
          <h1 className="text-3xl font-black tracking-tight text-editorial-ink leading-tight">برد افتخار سورنا</h1>
          <p className="text-[10px] text-editorial-muted font-bold uppercase tracking-[0.2em] mt-1">Sorena Highlight Board</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Progression Widget */}
        <div className="hidden lg:flex flex-col gap-1.5 min-w-[140px] px-4 py-2.5 bg-white/40 backdrop-blur-sm rounded-2xl border border-warm-divider/20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <div className={`w-5 h-5 rounded-full ${levelData.color} flex items-center justify-center shadow-sm`}>
                <Trophy className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-[10px] font-black text-editorial-ink uppercase">Lvl {levelData.level}</span>
            </div>
            <span className="text-[9px] font-bold text-editorial-muted uppercase">{toPersianDigits(currentXP)} XP</span>
          </div>
          <div className="h-1.5 w-full bg-warm-divider/30 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ease-out ${levelData.color}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Workspace Calendar Widget */}
        <div className="hidden lg:flex flex-col items-end gap-0.5 px-4 py-2 bg-warm-bg/20 rounded-2xl border border-warm-divider/20 select-none">
          <div className="flex items-center gap-2 text-warm-ink">
            <span className="text-[11px] font-black leading-none">{dateStr}</span>
            <Calendar className="w-3.5 h-3.5 text-warm-muted" />
          </div>
          <div className="flex items-center gap-2 text-warm-muted">
            <span className="text-[10px] font-bold leading-none">{timeStr}</span>
            <Clock className="w-3 h-3" />
          </div>
        </div>

        <div className="flex items-center gap-4 bg-warm-surface/50 border border-warm-divider p-2 rounded-[24px] shadow-sm">
          <div className="text-left hidden md:block px-4" dir="ltr">
            <p className="text-sm font-black text-editorial-ink leading-tight">{user.firstName} {user.lastName}</p>
            <p className="text-[9px] text-editorial-muted font-bold uppercase tracking-wider mt-0.5">{user.isAdmin ? 'System Administrator' : 'Sorena Member'}</p>
          </div>
          <button 
            onClick={onProfileClick}
            className="w-12 h-12 rounded-2xl bg-soft-blue flex items-center justify-center text-2xl cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-sm border border-black/5"
          >
            {user.avatar}
          </button>
          
          <div className="hidden sm:block w-[1px] h-8 bg-warm-divider mx-1" />
          
          <button 
            onClick={() => logout()}
            className="p-3 hover:bg-red-50 text-warm-muted hover:text-red-500 rounded-2xl transition-all"
            title="خروج"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

