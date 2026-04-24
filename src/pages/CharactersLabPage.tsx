import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Palette, User, Music, Move, Save } from 'lucide-react';
import CharacterRenderer from '../characters/CharacterRenderer';

export default function CharactersLabPage() {
  const [color, setColor] = useState('#22d3ee');
  const [expression, setExpression] = useState('neutral');
  const [gesture, setGesture] = useState('idle');

  return (
    <div className="h-full flex flex-col p-4 md:p-8 bg-slate-950 min-h-screen" dir="rtl">
      <header className="mb-8 md:mb-12 text-center md:text-right pt-12 md:pt-0">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">معمل الشخصيات</h1>
        <p className="text-slate-400 text-sm md:text-base">صمم وخصص روبوتك الخاص</p>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Preview Section */}
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl border border-slate-800 flex items-center justify-center relative overflow-hidden min-h-[400px] md:min-h-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500/5 via-transparent to-transparent" />
          <div className="w-48 h-72 md:w-64 md:h-96">
            <CharacterRenderer 
              color={color} 
              expression={expression} 
              gesture={gesture} 
              scale={window.innerWidth < 768 ? 1.2 : 1.5}
            />
          </div>
          
          <div className="absolute bottom-4 md:bottom-8 right-1/2 translate-x-1/2 md:right-8 md:translate-x-0 flex gap-2 md:gap-3">
             <button className="px-4 md:px-6 py-2 border border-slate-700 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors text-white text-sm">إعادة ضبط</button>
             <button className="px-4 md:px-6 py-2 bg-cyan-500 text-slate-950 font-bold rounded-xl hover:bg-cyan-400 transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/20 text-sm">
               <Save size={18} />
               حفظ الشخصية
             </button>
          </div>
        </div>

        {/* Customization Section */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 md:p-8 space-y-8 overflow-y-auto lg:max-h-[calc(100vh-250px)] mb-20 lg:mb-0">
          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Palette size={16} />
              الألوان والمظهر
            </h3>
            <div className="grid grid-cols-5 gap-3">
              {['#22d3ee', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#3b82f6', '#ffffff'].map(c => (
                <button 
                  key={c}
                  onClick={() => setColor(c)}
                  className={`aspect-square rounded-full border-2 ${color === c ? 'border-white scale-110' : 'border-transparent'} transition-all`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <User size={16} />
              تعبيرات الوجه
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {['neutral', 'happy', 'angry', 'surprised'].map(e => (
                <button 
                  key={e}
                  onClick={() => setExpression(e)}
                  className={`p-3 rounded-xl border text-sm font-bold transition-all ${expression === e ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                >
                  {e === 'neutral' && 'محايد'}
                  {e === 'happy' && 'سعيد'}
                  {e === 'angry' && 'غاضب'}
                  {e === 'surprised' && 'متفاجئ'}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Move size={16} />
              الإيماءات والحركات
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {['idle', 'wave'].map(g => (
                <button 
                  key={g}
                  onClick={() => setGesture(g)}
                  className={`p-3 rounded-xl border text-sm font-bold transition-all ${gesture === g ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                >
                  {g === 'idle' && 'هدوء'}
                  {g === 'wave' && 'تحية'}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Music size={16} />
              نمط الصوت
            </h3>
            <select className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm focus:border-cyan-500 outline-none text-white">
              <option>رجل آلي - عميق</option>
              <option>امرأة آلية - ناعم</option>
              <option>طفل آلي - مرح</option>
            </select>
          </section>
        </div>
      </div>
    </div>
  );
}
