import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { User } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserPlus, Trash2, Shield, User as UserIcon, Loader2, Users, Edit3 } from 'lucide-react';
import { registerEmployee, updateEmployee, deleteEmployee } from '../lib/auth-service';

interface UserManagerModalProps {
  currentUser: User;
  onClose: () => void;
}

export default function UserManagerModal({ currentUser, onClose }: UserManagerModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState<'add' | 'edit' | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as User)));
    });
    return () => unsubscribe();
  }, []);

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmployeeId(user.employeeId);
    setDepartment(user.department || '');
    setIsAdmin(user.isAdmin);
    setShowForm('edit');
  };

  const handleCloseForm = () => {
    setShowForm(null);
    setEditingUser(null);
    setFirstName(''); setLastName(''); setEmployeeId(''); setPassword(''); setDepartment(''); setIsAdmin(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (showForm === 'add') {
        await registerEmployee(employeeId, password, firstName, lastName, isAdmin, department);
      } else if (editingUser) {
        await updateEmployee(editingUser.id, { firstName, lastName, isAdmin, department });
      }
      console.log("User operation successful");
      handleCloseForm();
    } catch (err) {
      console.error("User operation FAILED:", err);
      alert(err instanceof Error ? err.message : 'خطا در عملیات');
    } finally {
      setLoading(false);
    }
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteUser = async (userToDelete: User) => {
    if (userToDelete.id === currentUser.id) return;

    setLoading(true);
    try {
      console.log("EXECUTING DELETE for:", userToDelete.id);
      await deleteEmployee(userToDelete.id);
      setDeletingId(null);
    } catch (err: any) {
      console.error("DELETE FAILED:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="absolute inset-0 bg-warm-ink/60 backdrop-blur-md" />
      
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} className="relative w-full max-w-2xl bg-warm-surface rounded-[40px] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border border-warm-divider">
        <div className="p-8 border-b border-warm-divider flex items-center justify-between bg-warm-bg/30">
          <div className="flex items-center space-x-reverse space-x-3">
            <div className="w-12 h-12 bg-warm-ink rounded-2xl flex items-center justify-center shadow-lg">
              <Users className="w-6 h-6 text-warm-surface" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-warm-ink leading-none">مدیریت کاربران</h2>
              <p className="text-[10px] text-warm-muted font-bold uppercase tracking-widest mt-1">Sorena Staff Directory</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-warm-bg rounded-2xl transition-all hover:scale-110 active:scale-95">
            <X className="w-6 h-6 text-warm-muted" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 no-scrollbar bg-warm-surface">
          {!showForm ? (
            <div className="space-y-4">
              <button 
                onClick={() => setShowForm('add')}
                className="w-full h-20 border-2 border-dashed border-warm-divider rounded-[32px] flex items-center justify-center space-x-reverse space-x-3 text-warm-muted hover:border-warm-ink hover:text-warm-ink hover:bg-warm-bg/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-warm-bg flex items-center justify-center group-hover:bg-warm-ink group-hover:text-warm-surface transition-colors">
                  <UserPlus className="w-5 h-5" />
                </div>
                <span className="font-black text-lg">افزودن همکار جدید</span>
              </button>

              <div className="space-y-4">
                {users.map(u => {
                  const isMaster = ['admin.sorena', 'velcior', 'velcior.admin'].includes(currentUser.employeeId.toLowerCase());
                  const canManage = u.id !== currentUser.id && (!u.isAdmin || isMaster);
                  const isConfirming = deletingId === u.id;

                  return (
                    <div key={u.id} className="bg-warm-bg/30 p-5 rounded-[32px] flex items-center justify-between border border-transparent hover:border-warm-divider hover:bg-warm-bg/50 transition-all">
                      <div className="flex items-center space-x-reverse space-x-4">
                        <div className="w-14 h-14 rounded-2xl bg-warm-surface flex items-center justify-center text-2xl shadow-sm border border-warm-divider">
                          {u.avatar}
                        </div>
                        <div>
                          <div className="flex items-center space-x-reverse space-x-2">
                            <span className="font-black text-lg text-warm-ink">{u.firstName} {u.lastName}</span>
                            {u.isAdmin && (
                              <div className="bg-soft-orange/10 text-soft-orange p-1 rounded-md">
                                <Shield className="w-3 h-3 fill-current" />
                              </div>
                            )}
                          </div>
                          <span className="text-xs text-warm-muted font-bold uppercase tracking-tight">{u.employeeId}</span>
                        </div>
                      </div>
                      
                      {canManage && (
                        <div className="flex items-center space-x-reverse space-x-2">
                          {!isConfirming ? (
                            <>
                              <button 
                                onClick={() => handleOpenEdit(u)}
                                className="p-3 text-warm-muted hover:text-warm-ink hover:bg-warm-surface rounded-2xl transition-all shadow-sm bg-warm-surface/50"
                              >
                                <Edit3 className="w-5 h-5" />
                              </button>
                              <button 
                                onClick={() => setDeletingId(u.id)}
                                className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all shadow-sm bg-red-50/20"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </>
                          ) : (
                            <div className="flex items-center space-x-reverse space-x-2 animate-in fade-in slide-in-from-left-2 duration-200">
                              <button 
                                onClick={() => handleDeleteUser(u)}
                                disabled={loading}
                                className="px-5 h-12 bg-red-500 text-white rounded-2xl font-black text-sm shadow-lg hover:bg-red-600 transition-all flex items-center"
                              >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'تایید حذف'}
                              </button>
                              <button 
                                onClick={() => setDeletingId(null)}
                                className="px-5 h-12 bg-warm-bg text-warm-muted rounded-2xl font-bold text-sm hover:bg-warm-divider"
                              >
                                لغو
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <motion.form 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              onSubmit={handleSubmit} 
              className="space-y-6"
            >
              <h3 className="text-xl font-bold text-warm-ink">
                {showForm === 'add' ? 'افزودن کاربر جدید' : `ویرایش کاربر: ${employeeId}`}
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-warm-muted uppercase pr-2">نام</label>
                  <input
                    type="text"
                    placeholder="نام"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full h-14 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-warm-muted uppercase pr-2">نام خانوادگی</label>
                  <input
                    type="text"
                    placeholder="نام خانوادگی"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="h-14 w-full bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-warm-muted uppercase pr-2">واحد / دپارتمان</label>
                <input
                  type="text"
                  placeholder="مثلا: فنی، مارکتینگ"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full h-14 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                />
              </div>

              {showForm === 'add' && (
                <>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-warm-muted uppercase pr-2">شناسه پرسنلی</label>
                    <input
                      type="text"
                      placeholder="شناسه کاربری (مثلا ali_r)"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      required
                      className="w-full h-14 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-warm-muted uppercase pr-2">رمز عبور اولیه</label>
                    <input
                      type="password"
                      placeholder="رمز عبور اولیه"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full h-14 bg-warm-bg border-0 rounded-2xl px-6 outline-none focus:ring-2 focus:ring-warm-ink transition-all"
                    />
                  </div>
                </>
              )}
              
              <label className="flex items-center space-x-reverse space-x-4 cursor-pointer p-6 bg-warm-bg rounded-3xl border-2 border-transparent hover:border-warm-divider transition-all">
                <input
                  type="checkbox"
                  checked={isAdmin}
                  onChange={(e) => setIsAdmin(e.target.checked)}
                  className="w-6 h-6 rounded-lg border-warm-divider text-warm-ink focus:ring-warm-ink"
                />
                <div className="flex-1">
                  <p className="font-bold text-warm-ink">دسترسی مدیر (Admin)</p>
                  <p className="text-[10px] text-warm-muted uppercase font-bold tracking-wider">اجازه ایجاد هایلایت و مدیریت کاربران</p>
                </div>
              </label>

              <div className="flex space-x-reverse space-x-4 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-16 bg-warm-ink text-warm-surface rounded-3xl font-black text-lg shadow-lg flex items-center justify-center hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  {loading ? <Loader2 className="animate-spin w-6 h-6" /> : (showForm === 'add' ? 'ایجاد کاربر جدید' : 'ذخیره تغییرات')}
                </button>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-8 h-16 bg-warm-bg text-warm-muted rounded-3xl font-bold hover:bg-warm-divider transition-all"
                >
                  انصراف
                </button>
              </div>
            </motion.form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
