import React, { useState } from 'react';
import { LayoutDashboard, Film, Users, Library, ShoppingBag, Settings, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'motion/react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Sidebar() {
  const { logout } = useAuth();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: t('dashboard'), path: '/dashboard' },
    { icon: Film, label: t('studio'), path: '/studio' },
    { icon: Users, label: t('characters'), path: '/characters' },
    { icon: Library, label: t('library'), path: '/library' },
    { icon: ShoppingBag, label: t('marketplace'), path: '/marketplace' },
    { icon: Settings, label: t('settings'), path: '/settings' },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-4 right-4 z-40 p-2 bg-slate-900 border border-slate-800 rounded-xl text-cyan-400 shadow-lg"
      >
        <Menu size={24} />
      </button>

      {/* Sidebar Container */}
      <AnimatePresence mode="wait">
        {(isOpen || window.innerWidth >= 1024) && (
          <>
            {/* Backdrop for mobile */}
            {isOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="lg:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40"
              />
            )}

            <motion.div 
              initial={window.innerWidth < 1024 ? { x: '100%' } : false}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed lg:static inset-y-0 right-0 w-64 h-full bg-slate-900 text-white flex flex-col p-4 border-l border-slate-800 z-50 shadow-2xl lg:shadow-none" 
              dir="rtl"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
                  <div className="w-8 h-8 bg-cyan-400 rounded-lg shadow-lg shadow-cyan-500/20" />
                  كيان AI
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="lg:hidden p-2 text-slate-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="mb-6 flex gap-2">
                <button 
                  onClick={() => i18n.changeLanguage('ar')}
                  className={cn(
                    "flex-1 px-2 py-1.5 text-[10px] font-bold rounded-lg transition-all",
                    i18n.language === 'ar' ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20" : "bg-slate-800 text-slate-400 hover:text-white"
                  )}
                >AR</button>
                <button 
                  onClick={() => i18n.changeLanguage('en')}
                  className={cn(
                    "flex-1 px-2 py-1.5 text-[10px] font-bold rounded-lg transition-all",
                    i18n.language === 'en' ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20" : "bg-slate-800 text-slate-400 hover:text-white"
                  )}
                >EN</button>
              </div>

              <nav className="flex-1 flex flex-col gap-1.5">
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                      location.pathname === item.path 
                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-inner" 
                        : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                    )}
                  >
                    <item.icon size={20} className={cn("transition-transform group-hover:scale-110", location.pathname === item.path && "text-cyan-400")} />
                    <span className="font-semibold text-sm">{item.label}</span>
                    {location.pathname === item.path && (
                      <motion.div 
                        layoutId="active-pill"
                        className="absolute right-0 w-1 h-6 bg-cyan-400 rounded-l-full shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                      />
                    )}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto pt-4 border-t border-slate-800">
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 p-3 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-all w-full group"
                >
                  <LogOut size={20} className="transition-transform group-hover:-translate-x-1" />
                  <span className="font-semibold text-sm">تسجيل الخروج</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

