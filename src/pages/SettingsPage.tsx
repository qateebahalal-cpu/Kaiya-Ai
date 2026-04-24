import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Bell, Shield, Wallet, Globe, Mail, LogOut, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const { userData, logout, user } = useAuth();

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-full flex flex-col bg-slate-950 min-h-screen text-white" dir="rtl">
      <header className="mb-8 md:mb-12 text-center md:text-right pt-12 md:pt-0">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">الإعدادات</h1>
        <p className="text-slate-400 text-sm md:text-base">إدارة حسابك وتفضيلات التطبيق</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Nav - Hidden or collapsed on mobile */}
        <div className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 scrollbar-hide md:overflow-visible md:pb-0">
          <SettingsNavItem icon={<User size={18} />} label="الملف" active />
          <SettingsNavItem icon={<Bell size={18} />} label="الإشعارات" />
          <SettingsNavItem icon={<Shield size={18} />} label="الأمان" />
          <SettingsNavItem icon={<Globe size={18} />} label="اللغة" />
          <SettingsNavItem icon={<Wallet size={18} />} label="الاشتراك" />
          
          <div className="hidden md:block pt-8">
            <button 
              onClick={logout}
              className="flex items-center gap-3 p-3 rounded-xl text-rose-400 hover:bg-rose-500/10 w-full transition-colors"
            >
              <LogOut size={18} />
              <span className="font-medium text-sm">تسجيل الخروج</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3 space-y-6 md:space-y-8">
          <section className="bg-slate-900 border border-slate-800 rounded-2xl md:rounded-3xl p-6 md:p-8">
             <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 pb-8 border-b border-slate-800 text-center sm:text-right">
                <div className="w-20 h-20 rounded-3xl bg-cyan-500 flex items-center justify-center text-slate-950 font-bold text-3xl shadow-xl shadow-cyan-500/20 overflow-hidden shrink-0">
                  {userData?.photoURL ? <img src={userData.photoURL} alt="" /> : userData?.displayName?.charAt(0) || 'U'}
                </div>
                <div className="flex-1">
                   <h2 className="text-xl md:text-2xl font-bold mb-1">{userData?.displayName || 'مستخدم كيان'}</h2>
                   <div className="flex items-center justify-center sm:justify-start gap-2 text-slate-500 text-sm">
                      <Mail size={14} />
                      <span>{userData?.email}</span>
                   </div>
                </div>
                <div className="sm:mr-auto">
                   <div className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full text-[10px] md:text-xs font-bold flex items-center gap-2">
                     <CheckCircle size={14} />
                     حساب موثق
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                <div>
                  <label className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 block">الاسم المعروض</label>
                  <input 
                    type="text" 
                    defaultValue={userData?.displayName || ''} 
                    className="w-full bg-slate-800/50 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-cyan-500 transition-colors text-sm md:text-base"
                  />
                </div>
                <div>
                  <label className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 block">معرف المستخدم</label>
                  <input 
                    type="text" 
                    readOnly
                    value={userData?.uid || ''} 
                    className="w-full bg-slate-800/30 border border-slate-800 rounded-xl px-4 py-3 text-slate-500 cursor-not-allowed text-[10px] md:text-sm truncate"
                  />
                </div>
             </div>

             <div className="mt-8 flex justify-end">
                <button className="w-full sm:w-auto px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition-all shadow-lg active:scale-95 shadow-cyan-500/20">
                  حفظ التغييرات
                </button>
             </div>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-2xl md:rounded-3xl p-6 md:p-8 mb-20 md:mb-0">
             <h3 className="text-lg font-bold mb-6">اشتراكك الحالي</h3>
             <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 md:p-6 bg-slate-950/50 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-purple-500/20 shrink-0">Pro</div>
                  <div>
                    <h4 className="font-bold text-sm md:text-base">كيان بريميوم</h4>
                    <p className="text-[10px] text-slate-500">ينتهي في 24 مايو 2026</p>
                  </div>
                </div>
                <button className="text-sm font-bold text-cyan-400 hover:underline">إدارة الاشتراك</button>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function SettingsNavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-right ${active ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm' : 'text-slate-400 hover:bg-slate-900 hover:text-white'}`}>
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}
