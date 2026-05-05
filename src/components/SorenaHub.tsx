import React from 'react';
import { motion } from 'framer-motion';
import { User } from '../types';
import { 
  BarChart3, 
  Trophy, 
  Users, 
  Calendar, 
  MessageSquare, 
  Settings, 
  Target,
  Rocket,
  LogOut
} from 'lucide-react';
import { calculateLevel } from '../utils/progression';
import { logout } from '../lib/auth-service';

interface SorenaHubProps {
  user: User;
  onNavigate: (page: string) => void;
}

export default function SorenaHub({ user, onNavigate }: SorenaHubProps) {
  const levelData = calculateLevel(user.xp || 0);

  const apps = [
    {
      id: 'highlight-board',
      title: 'برد افتخار سورنا',
      subtitle: 'Highlight Board',
      description: 'ثبت و مشاهده افتخارات و دستاوردهای همکاران',
      icon: Trophy,
      color: 'bg-soft-gold',
      status: 'active'
    },
    {
      id: 'performance',
      title: 'ارزیابی عملکرد',
      subtitle: 'Performance Reviews',
      description: 'مدیریت و مشاهده گزارش‌های عملکردی',
      icon: BarChart3,
      color: 'bg-soft-blue',
      status: 'coming-soon'
    },
    {
      id: 'tasks',
      title: 'مدیریت وظایف',
      subtitle: 'Task Management',
      description: 'رهگیری پروژه‌ها و تسک‌های روزانه تیم',
      icon: Target,
      color: 'bg-soft-green',
      status: 'coming-soon'
    },
    {
      id: 'internal-chat',
      title: 'گفتگوی سازمانی',
      subtitle: 'Internal Messenger',
      description: 'ارتباط مستقیم و سریع با اعضای تیم',
      icon: MessageSquare,
      color: 'bg-soft-orange',
      status: 'coming-soon'
    }
  ];

  return (
    <div className="min-h-screen bg-editorial-bg flex flex-col p-6 md:p-12 overflow-x-hidden">
      {/* Top Welcome Bar */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto w-full flex items-center justify-between mb-16"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-4xl shadow-sm border border-black/5 overflow-hidden">
             {user.profilePicURL ? (
                <img src={user.profilePicURL} alt="User" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
             ) : user.avatar}
          </div>
          <div>
            <h2 className="text-2xl font-black text-editorial-ink leading-tight">سلام، {user.firstName} عزیز</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-0.5 rounded-md ${levelData.color} text-white text-[10px] font-black uppercase shadow-sm`}>
                Lvl {levelData.level}
              </span>
              <p className="text-[10px] text-editorial-muted font-bold uppercase tracking-widest">به مرکز کنترل سورنا خوش آمدی</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/40 backdrop-blur-md rounded-2xl flex items-center justify-center text-editorial-muted hover:text-editorial-ink transition-colors cursor-pointer border border-white/40">
             <Settings className="w-6 h-6" />
          </div>
          <button 
            onClick={() => logout()}
            className="w-12 h-12 bg-white/40 backdrop-blur-md rounded-2xl flex items-center justify-center text-editorial-muted hover:text-red-500 transition-colors cursor-pointer border border-white/40"
            title="خروج"
          >
             <LogOut className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Main Hero Header */}
      <div className="max-w-6xl mx-auto w-full mb-12">
        <motion.h1 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-5xl md:text-7xl font-black text-editorial-ink leading-[1.1] tracking-tighter"
        >
          امروز به کجا<br/>
          <span className="text-soft-orange">سر میزنی؟</span>
        </motion.h1>
      </div>

      {/* App Grid */}
      <div className="max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {apps.map((app, idx) => (
          <motion.button
            key={app.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => app.status === 'active' && onNavigate('highlight-board')}
            disabled={app.status !== 'active'}
            className={`group relative p-8 rounded-[40px] text-right flex flex-col items-start h-80 transition-all border-2
              ${app.status === 'active' 
                ? 'bg-white border-transparent shadow-xl hover:shadow-2xl hover:-translate-y-2 cursor-pointer' 
                : 'bg-white/40 border-white/20 grayscale opacity-70 cursor-not-allowed'}`}
          >
            <div className={`w-16 h-16 ${app.color} rounded-2xl flex items-center justify-center mb-auto shadow-sm group-hover:scale-110 transition-transform`}>
              <app.icon className="w-8 h-8 text-white" />
            </div>

            <div className="w-full">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-black text-editorial-muted uppercase tracking-[0.2em]">{app.subtitle}</p>
                {app.status === 'coming-soon' && (
                  <span className="bg-editorial-ink text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase">Coming Soon</span>
                )}
              </div>
              <h3 className="text-2xl font-black text-editorial-ink mb-2">{app.title}</h3>
              <p className="text-xs text-editorial-muted font-bold leading-relaxed">{app.description}</p>
            </div>

            {app.status === 'active' && (
              <div className="absolute bottom-8 left-8 w-10 h-10 bg-editorial-ink rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                <Rocket className="w-5 h-5 rotate-45" />
              </div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Footer Decoration */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-auto pt-16 text-center"
      >
        <p className="text-[10px] text-editorial-muted font-bold uppercase tracking-[0.5em]">Sorena Ecosystem v2.0 • 2026</p>
      </motion.div>
    </div>
  );
}
