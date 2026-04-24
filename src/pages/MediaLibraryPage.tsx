import React, { useState } from 'react';
import { Search, Filter, Grid, List as ListIcon, Upload, Image as ImageIcon, Music, Video, MoreVertical, Trash2, X, Play, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MediaFile {
  id: string;
  name: string;
  type: 'صورة' | 'صوت' | 'فيديو';
  url: string;
  icon: React.ReactNode;
}

export default function MediaLibraryPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null);

  const mockFiles: MediaFile[] = [
    { id: '1', name: "خلفية_تقنية.png", type: "صورة", url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800", icon: <ImageIcon className="text-blue-400" size={32} /> },
    { id: '2', name: "موسيقى_خلفية.mp3", type: "صوت", url: "#", icon: <Music className="text-emerald-400" size={32} /> },
    { id: '3', name: "انتقال_مشهد.mp4", type: "فيديو", url: "#", icon: <Video className="text-rose-400" size={32} /> },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col h-full bg-slate-950 min-h-screen" dir="rtl">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">مكتبة الوسائط</h1>
          <p className="text-slate-400 text-sm md:text-base">إدارة الصور، الأصوات، ومقاطع الفيديو الخاصة بك</p>
        </div>
        <button className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 shadow-cyan-500/20">
          <Upload size={20} />
          <span>رفع ملفات</span>
        </button>
      </header>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-8 border-b border-slate-800">
        <div className="flex items-center gap-4 flex-1 w-full max-w-md">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="ابحث عن ملف..." 
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pr-10 pl-4 text-sm focus:border-cyan-500 outline-none text-white transition-all"
            />
          </div>
          <button className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors">
            <Filter size={18} />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 self-end md:self-auto">
          <button 
            onClick={() => setView('grid')}
            className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-slate-800 text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-white'}`}
          >
            <Grid size={18} />
          </button>
          <button 
            onClick={() => setView('list')}
            className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-slate-800 text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-white'}`}
          >
            <ListIcon size={18} />
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 md:gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide text-white">
        {['الكل', 'الصور', 'الأصوات', 'الفيديو', 'الخلفيات'].map(cat => (
          <button key={cat} className="px-4 md:px-6 py-2 bg-slate-900 border border-slate-800 rounded-full text-xs md:text-sm font-medium hover:border-cyan-500/50 transition-all whitespace-nowrap">
            {cat}
          </button>
        ))}
      </div>

      {/* Files Placeholder */}
      <div className="flex-1">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
          {mockFiles.map(file => (
            <MediaItem 
              key={file.id} 
              file={file} 
              onSelect={() => setSelectedMedia(file)}
            />
          ))}
        </div>
        
        <div className="mt-12 md:mt-20 text-center py-12 md:py-20 bg-slate-900/20 rounded-3xl border-2 border-dashed border-slate-800">
           <Upload className="mx-auto text-slate-700 mb-4" size={48} />
           <h3 className="text-lg font-bold text-slate-500">لا توجد المزيد من الملفات</h3>
           <p className="text-slate-600 text-sm">اسحب الملفات هنا للرفع السريع</p>
        </div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {selectedMedia && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm"
            onClick={() => setSelectedMedia(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-800 rounded-lg text-cyan-400">
                    {selectedMedia.type === 'صورة' && <ImageIcon size={20} />}
                    {selectedMedia.type === 'صوت' && <Music size={20} />}
                    {selectedMedia.type === 'فيديو' && <Video size={20} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-white leading-none">{selectedMedia.name}</h3>
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{selectedMedia.type}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedMedia(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 bg-slate-950 flex items-center justify-center overflow-hidden min-h-[300px]">
                {selectedMedia.type === 'صورة' && (
                  <img src={selectedMedia.url} alt={selectedMedia.name} className="max-w-full max-h-full object-contain" />
                )}
                {selectedMedia.type === 'صوت' && (
                  <div className="flex flex-col items-center gap-6 p-12">
                    <div className="w-32 h-32 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 animate-pulse">
                      <Music size={64} />
                    </div>
                    <div className="w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                       <div className="w-1/3 h-full bg-cyan-500" />
                    </div>
                    <button className="w-16 h-16 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center hover:scale-110 transition-transform">
                      <Play size={32} />
                    </button>
                  </div>
                )}
                {selectedMedia.type === 'فيديو' && (
                  <div className="relative group w-full h-full flex items-center justify-center bg-black">
                    <Video size={64} className="text-slate-800" />
                    <div className="absolute inset-0 flex items-center justify-center">
                       <button className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md text-white flex items-center justify-center hover:bg-white/20 transition-all">
                          <Play size={40} className="mr-1" />
                       </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
                 <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span>الحجم: 2.4 MB</span>
                    <span>الأبعاد: 1920x1080</span>
                 </div>
                 <div className="flex gap-2">
                    <button className="px-4 py-2 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-slate-700 transition-colors">تنزيل</button>
                    <button className="px-4 py-2 bg-cyan-500 text-slate-950 rounded-xl text-sm font-bold hover:bg-cyan-400 transition-colors">استخدام في مشروع</button>
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MediaItem({ file, onSelect }: { file: MediaFile, onSelect: () => void }) {
  return (
    <div 
      onClick={onSelect}
      className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-cyan-500/50 transition-all shadow-lg text-right cursor-pointer"
    >
      <div className="aspect-square bg-slate-800 flex items-center justify-center relative">
        <div className="transform group-hover:scale-110 transition-transform">{file.icon}</div>
        {file.type === 'صورة' && (
          <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-white" />
        )}
        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
            onClick={(e) => { e.stopPropagation(); }}
            className="p-1.5 bg-slate-950/80 rounded-lg text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-lg"
           >
             <Trash2 size={14} />
           </button>
        </div>
      </div>
      <div className="p-3">
        <h4 className="text-xs md:text-sm font-bold text-white truncate mb-1">{file.name}</h4>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{file.type}</span>
      </div>
    </div>
  );
}

