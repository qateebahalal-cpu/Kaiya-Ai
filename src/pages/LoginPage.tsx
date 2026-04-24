import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { Chrome, UserCircle } from 'lucide-react';

export default function LoginPage() {
  const { signInWithGoogle, signInAsGuest } = useAuth();

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-950 font-sans" dir="rtl">
      {/* Visual Section */}
      <div className="hidden lg:flex flex-col items-center justify-center bg-slate-900 border-l border-slate-800 p-12 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center"
        >
          <div className="w-32 h-32 bg-cyan-500 rounded-3xl mx-auto mb-8 shadow-2xl shadow-cyan-500/20 rotate-3 animate-pulse" />
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">كيان AI</h1>
          <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
            مستقبل إنتاج الفيديو التفاعلي بدأ هنا. أنشئ، حرك، وتواصل بطريقة لم تعهدها من قبل.
          </p>
        </motion.div>

        {/* Abstract shapes */}
        <div className="absolute top-1/4 -right-20 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* Login Form Section */}
      <div className="flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md text-center"
        >
          <div className="lg:hidden mb-8">
            <h1 className="text-3xl font-bold text-white">كيان AI</h1>
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">مرحباً بعودتك!</h2>
          <p className="text-slate-400 mb-8">سجل الدخول أو واصل كضيف للبدء</p>

          <div className="space-y-4">
            <button
              onClick={() => signInWithGoogle()}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-900 font-bold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-[0.98]"
            >
              <Chrome size={20} className="text-rose-500" />
              <span>تسجيل الدخول عبر جوجل</span>
            </button>

            <button
              onClick={() => signInAsGuest()}
              className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg active:scale-[0.98] border border-slate-700"
            >
              <UserCircle size={20} className="text-cyan-400" />
              <span>الدخول كضيف (بدون حساب)</span>
            </button>
          </div>

          <div className="mt-8 flex items-center gap-4 text-slate-600">
            <div className="h-px bg-slate-800 flex-1" />
            <span className="text-sm">أو واصل عبر</span>
            <div className="h-px bg-slate-800 flex-1" />
          </div>

          <p className="mt-8 text-sm text-slate-500">
            باستخدامك لموقعنا، فإنك توافق على <a href="#" className="text-cyan-400 hover:underline">شروط الخدمة</a> و <a href="#" className="text-cyan-400 hover:underline">سياسة الخصوصية</a>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
