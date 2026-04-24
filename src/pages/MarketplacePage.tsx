import React from 'react';
import { ShoppingBag, Search, Star, Download, Tag, Layout, Users, Music, Plus } from 'lucide-react';

export default function MarketplacePage() {
  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto h-full flex flex-col bg-slate-950 min-h-screen text-white" dir="rtl">
      <header className="mb-12 text-center md:text-right pt-12 md:pt-0">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">متجر الإضافات</h1>
        <p className="text-slate-400 text-sm md:text-base">حمل قوالب وشخصيات وأصوات حصرية للمجتمع</p>
      </header>

      <div className="flex flex-col md:flex-row gap-8 mb-12">
         <div className="flex-1 relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
            <input 
              type="text" 
              placeholder="ابحث عن شخصيات، قوالب، أو أصوات..." 
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pr-12 pl-6 outline-none focus:border-cyan-500 transition-all font-medium"
            />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside className="space-y-8">
           <section>
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">التصنيفات</h3>
             <nav className="space-y-1">
                <MarketCategory icon={<Layout size={18} />} label="قوالب الفيديوهات" count={24} active />
                <MarketCategory icon={<Users size={18} />} label="شخصيات ثلاثية الأبعاد" count={156} />
                <MarketCategory icon={<Music size={18} />} label="مكتبة الأصوات" count={89} />
             </nav>
           </section>
        </aside>

        <main className="md:col-span-3">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <MarketItem title="الروبوت المستكشف" author="أحمد علي" rating={4.9} downloads="1.2k" price="مجاني" />
              <MarketItem title="قالب العروض التقنية" author="كيان ستوديو" rating={5.0} downloads="850" price="12$" />
              <MarketItem title="حزمة إيماءات المرح" author="سارة محمد" rating={4.7} downloads="2.1k" price="مجاني" />
           </div>
        </main>
      </div>
    </div>
  );
}

function MarketCategory({ icon, label, count, active = false }: { icon: React.ReactNode, label: string, count: number, active?: boolean }) {
  return (
    <button className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${active ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}>
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <span className="text-[10px] font-bold bg-slate-800 px-2 py-0.5 rounded-full text-slate-500">{count}</span>
    </button>
  );
}

function MarketItem({ title, author, rating, downloads, price }: { title: string, author: string, rating: number, downloads: string, price: string }) {
  return (
    <div className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-cyan-500/30 transition-all shadow-xl">
       <div className="aspect-video bg-slate-800 relative">
          <div className="absolute top-3 left-3 bg-slate-950/80 px-2 py-1 rounded-lg text-[10px] font-bold text-cyan-400 border border-cyan-500/20">{price}</div>
       </div>
       <div className="p-5">
          <h4 className="font-bold text-white mb-1 group-hover:text-cyan-400 transition-colors uppercase text-sm tracking-tight">{title}</h4>
          <p className="text-xs text-slate-500 mb-4">بواسطة {author}</p>
          
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="flex items-center gap-1">
                   <Star size={12} className="text-amber-400 fill-amber-400" />
                   <span>{rating}</span>
                </div>
                <div className="flex items-center gap-1">
                   <Download size={12} />
                   <span>{downloads}</span>
                </div>
             </div>
             <button className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 transition-all flex items-center justify-center text-slate-400 shadow-sm">
                <Plus size={16} />
             </button>
          </div>
       </div>
    </div>
  );
}
