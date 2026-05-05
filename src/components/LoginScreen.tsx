import React, { useState } from 'react';
import { loginWithEmployeeId } from '../lib/auth-service';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Lock, User as UserIcon, Eye, EyeOff } from 'lucide-react';

export default function LoginScreen() {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await loginWithEmployeeId(employeeId, password);
    } catch (err: any) {
      setError(err.message || 'شناسه یا رمز عبور اشتباه است');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-editorial-bg p-4" dir="rtl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-[32px] p-8 md:p-12 shadow-2xl border border-editorial-line"
      >
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-soft-gold rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-sm">🏢</div>
          <h1 className="text-3xl font-bold text-editorial-ink mb-2">ورود همکاران</h1>
          <p className="text-editorial-muted font-medium">به پلتفرم سورنا خوش آمدید</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-editorial-muted uppercase tracking-wider mr-2">شناسه پرسنلی</label>
            <div className="relative">
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value.toLowerCase())}
                className="w-full h-14 bg-editorial-bg border border-editorial-line rounded-2xl px-12 focus:ring-1 focus:ring-editorial-ink outline-none transition-all placeholder:text-editorial-muted/30 font-mono"
                placeholder="ID"
                required
              />
              <UserIcon className="absolute right-4 top-1/2 -translate-y-1/2 text-editorial-muted w-5 h-5 opacity-40" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-editorial-muted uppercase tracking-wider mr-2">رمز عبور</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 bg-editorial-bg border border-editorial-line rounded-2xl px-12 focus:ring-1 focus:ring-editorial-ink outline-none transition-all placeholder:text-editorial-muted/30"
                placeholder="رمز عبور شما"
                required
              />
              <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-editorial-muted w-5 h-5 opacity-40" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-editorial-muted hover:text-editorial-ink transition-colors"
                title={showPassword ? "عدم نمایش رمز" : "نمایش رمز"}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-red-500 text-sm bg-red-50 p-4 rounded-2xl border border-red-100 flex items-center justify-center font-bold"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-16 bg-editorial-ink text-white rounded-2xl font-bold text-lg flex items-center justify-center hover:bg-opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'ورود به سامانه'}
          </button>
        </form>

        <div className="mt-12 text-center">
          <div className="text-[10px] text-editorial-muted font-bold uppercase tracking-widest opacity-30">
            Sorena Home, Built with ❤️ by Dayere Marketing Agency.
          </div>
        </div>
      </motion.div>
    </div>
  );
}

