import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { firestoreService } from '../services/firestoreService';
import { geminiService } from '../services/geminiService';
import { Project, Scene } from '../types';
import { toast } from 'react-hot-toast';
import { 
  ArrowRight, Save, Play, Plus, Sparkles, ChevronRight, ChevronLeft, 
  Settings, Trash2, Type, User as UserIcon, Palette, LayoutDashboard,
  RotateCcw, RotateCw, Eye, Download, Search, Box, Zap, Music, Smile, 
  Cloud, Check, MoreVertical, Maximize2, Volume2, List, Clock, Layers, X,
  Undo2, Redo2, HelpCircle, Share2, MousePointer2, Wand2, MonitorPlay
} from 'lucide-react';
import CharacterRenderer from '../characters/CharacterRenderer';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ----------------------------------------------------------------------------
// 1. Loading Overlay Component
// ----------------------------------------------------------------------------
const LoadingOverlay = ({ projectTitle }: { projectTitle: string }) => {
  const phrases = [
    "نقوم بتجهيز مسرح الإبداع...",
    "الشخصيات تستعد للظهور...",
    "نجهز الأدوات السحرية...",
    "الإلهام في الطريق إليك...",
    "جاري استدعاء الذكاء الاصطناعي...",
    "نصقل السيناريو الخاص بك..."
  ];
  const [phrase, setPhrase] = useState(phrases[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhrase(phrases[Math.floor(Math.random() * phrases.length)]);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: -50 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="relative mb-12">
        <motion.div 
          animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-cyan-500/20 rounded-full blur-3xl"
        />
        <div className="w-64 h-64 relative z-10 flex items-center justify-center">
           <CharacterRenderer color="#22d3ee" expression="neutral" gesture="idle" scale={1.4} />
        </div>
        
        {/* Circular Progress */}
        <svg className="absolute inset-x-[-20px] inset-y-[-20px] w-[300px] h-[300px] -rotate-90 pointer-events-none">
          <circle 
            cx="150" cy="150" r="145" 
            className="stroke-slate-900 fill-none" strokeWidth="2" 
          />
          <motion.circle 
            cx="150" cy="150" r="145" 
            className="stroke-cyan-500 fill-none" strokeWidth="3" 
            strokeDasharray="911"
            initial={{ strokeDashoffset: 911 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 2, ease: "linear" }}
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-4">
        {projectTitle || "كيان AI"}
      </h2>
      
      <div className="flex flex-col items-center gap-2">
        <motion.p 
          key={phrase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-cyan-400 font-bold"
        >
          {phrase}
        </motion.p>
        <div className="flex gap-1 mt-4">
          {[0, 1, 2].map(i => (
            <motion.div 
              key={i}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              className="w-1.5 h-1.5 bg-cyan-500 rounded-full"
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

// ----------------------------------------------------------------------------
// 2. Main Studio Page
// ----------------------------------------------------------------------------
export default function StudioPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  
  // States
  const [project, setProject] = useState<Project | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [leftTab, setLeftTab] = useState<'text' | 'assets' | 'effects' | 'bg' | 'audio' | 'gestures'>('text');
  const [inspectorTab, setInspectorTab] = useState<'main' | 'audio' | 'visual' | 'text' | 'ai'>('main');

  const [undoStack, setUndoStack] = useState<Scene[][]>([]);
  const [redoStack, setRedoStack] = useState<Scene[][]>([]);

  // --------------------------------------------------------------------------
  // Data Fetching & Sync
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!projectId) return;

    const unsubProject = firestoreService.getProject(projectId, (data) => {
      setProject(data);
      if (isLoading) setTimeout(() => setIsLoading(false), 2000);
    });

    const unsubScenes = firestoreService.getScenes(projectId, (data) => {
      if (data.length === 0) {
        handleAddScene();
      } else {
        setScenes(data.sort((a, b) => (a.order || 0) - (b.order || 0)));
      }
    });

    return () => {
      unsubProject();
      unsubScenes();
    };
  }, [projectId]);

  // Auto-save logic
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!projectId || scenes.length === 0) return;
      setSaveStatus('saving');
      try {
        const promises = scenes.map(s => firestoreService.updateScene(projectId, s.id, s));
        await Promise.all(promises);
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
      } catch (err) {
        console.error("Save failed", err);
        setSaveStatus('idle');
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [scenes, projectId]);

  // --------------------------------------------------------------------------
  // Handlers
  // --------------------------------------------------------------------------
  const handleAddScene = async () => {
    if (!projectId) return;
    const newScene: Partial<Scene> = {
      text: '',
      duration: 5,
      order: scenes.length,
      voiceConfig: { voiceId: 'default', speed: 1, pitch: 1, emotion: 'neutral', volume: 1 },
      visualConfig: { backgroundType: 'color', backgroundColor: '#0f172a', backgroundPath: '', transitionEffect: 'none', textOverlays: [] },
      characterConfig: { characterId: 'default', scale: 1, position: { x: 0, y: 0 } },
    };
    await firestoreService.createScene(projectId, newScene);
  };

  const updateScene = (updates: Partial<Scene>) => {
    setScenes(prev => {
      const next = [...prev];
      next[activeSceneIndex] = { ...next[activeSceneIndex], ...updates };
      return next;
    });
  };

  const activeScene = scenes[activeSceneIndex];

  return (
    <div className="h-screen w-full bg-slate-950 text-white overflow-hidden flex flex-col font-sans select-none" dir="rtl">
      <AnimatePresence>
        {isLoading && <LoadingOverlay projectTitle={project?.title || ""} />}
      </AnimatePresence>

      {/* 1. TOP TOOLBAR (62px) */}
      <header className="h-[62px] min-h-[62px] border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-xl flex items-center justify-between px-4 z-50 overflow-hidden">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-800/50 hover:bg-slate-700 transition-all text-slate-400 hover:text-white border border-slate-700/30"
          >
            <ArrowRight size={20} />
          </button>
          
          <div className="flex flex-col">
            <h1 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-2">
              <span className="truncate max-w-[200px]">{project?.title || "جاري التحميل..."}</span>
              <Settings size={12} className="text-slate-500 cursor-pointer" />
            </h1>
            <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold uppercase tracking-widest">
               <span>المشاريع</span>
               <ChevronLeft size={8} />
               <span className="text-cyan-500">الاستوديو</span>
               <div className="w-1 h-1 bg-slate-800 rounded-full mx-1" />
               <span>v1.2.0</span>
            </div>
          </div>
        </div>

        {/* Action Buttons Group */}
        <div className="flex items-center gap-1.5 bg-slate-950/40 p-1 rounded-2xl border border-slate-800/60 shadow-inner">
           <ToolbarIcon icon={<Undo2 size={18} />} tooltip="تراجع" disabled={undoStack.length === 0} />
           <ToolbarIcon icon={<Redo2 size={18} />} tooltip="إعادة" disabled={redoStack.length === 0} />
           <div className="w-px h-6 bg-slate-800 mx-1" />
           <ToolbarIcon 
              icon={<Save size={18} />} 
              tooltip="حفظ الآن" 
              active={saveStatus === 'saving'}
              success={saveStatus === 'saved'}
           />
           <div className="w-px h-6 bg-slate-800 mx-1" />
           <ToolbarIcon 
              icon={<Sparkles size={18} />} 
              tooltip="مساعد Gemini" 
              className="text-purple-400 group-hover:text-purple-300"
              onClick={() => setIsAnalyzing(true)}
              active={isAnalyzing}
           />
           <ToolbarIcon 
              icon={<Eye size={18} />} 
              tooltip="المعاينة الحية" 
              onClick={() => setViewMode(viewMode === 'preview' ? 'edit' : 'preview')}
           />
           
           <button className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-500/20 active:scale-95">
             <Share2 size={16} />
             <span>تصدير</span>
           </button>
        </div>

        {/* Global Stats/Status Info */}
        <div className="hidden lg:flex items-center gap-6">
           <div className="flex items-center gap-3 px-4 py-1.5 bg-slate-900/60 rounded-xl border border-slate-800/40">
              <div className="flex items-center gap-2">
                 <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-2 h-2 rounded-full bg-emerald-500" 
                 />
                 <span className="text-[10px] text-slate-400 font-bold uppercase">متصل</span>
              </div>
              <div className="h-3 w-px bg-slate-800" />
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase">
                 <Clock size={12} className="text-slate-500" />
                 <span>{scenes.reduce((a, b) => a + (b.duration || 0), 0)}s</span>
              </div>
              <div className="h-3 w-px bg-slate-800" />
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase">
                 <Type size={12} className="text-slate-500" />
                 <span>{scenes.reduce((a, b) => a + (b.text?.length || 0), 0)}</span>
              </div>
           </div>
           
           <div className="flex items-center gap-2">
              <button className="p-2 text-slate-500 hover:text-white transition-colors"><HelpCircle size={20} /></button>
              <button className="p-2 text-slate-500 hover:text-white transition-colors"><Settings size={20} /></button>
           </div>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT SIDEBAR: Library (280px) */}
        <aside className="w-16 lg:w-[280px] bg-slate-900/50 border-l border-slate-800/60 flex flex-col transition-all group/sidebar z-40">
           <div className="flex flex-col lg:flex-row h-full overflow-hidden">
              {/* Tab Icons (Vertical) */}
              <div className="w-16 h-full border-l border-slate-800 flex flex-col items-center py-6 gap-6 bg-slate-950/20 shrink-0">
                 <NavTab active={leftTab === 'text'} onClick={() => setLeftTab('text')} icon={<Type />} label="نص" />
                 <NavTab active={leftTab === 'assets'} onClick={() => setLeftTab('assets')} icon={<Box />} label="عناصر" />
                 <NavTab active={leftTab === 'effects'} onClick={() => setLeftTab('effects')} icon={<Zap />} label="أثر" />
                 <NavTab active={leftTab === 'bg'} onClick={() => setLeftTab('bg')} icon={<Palette />} label="خلفية" />
                 <NavTab active={leftTab === 'audio'} onClick={() => setLeftTab('audio')} icon={<Music />} label="صوت" />
                 <NavTab active={leftTab === 'gestures'} onClick={() => setLeftTab('gestures')} icon={<Smile />} label="إيماء" />
              </div>

              {/* Tab Panels (Desktop) */}
              <div className="hidden lg:flex flex-col flex-1 overflow-hidden bg-slate-900/30">
                 <div className="p-4 border-b border-slate-800/50">
                    <div className="relative">
                       <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                       <input 
                          placeholder="ابحث..."
                          className="w-full bg-slate-950/40 border border-slate-800 rounded-xl py-1.5 pr-8 pl-3 text-xs outline-none focus:border-cyan-500/30"
                       />
                    </div>
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    {/* Content changes based on leftTab */}
                    <div className="space-y-6">
                       {leftTab === 'text' && <TextLibrary />}
                       {leftTab === 'assets' && <AssetsLibrary />}
                    </div>
                 </div>
              </div>
           </div>
        </aside>

        {/* CENTRAL AREA: Editor & Preview */}
        <main className="flex-1 flex flex-col overflow-hidden bg-slate-950 p-6 gap-6 relative">
           
           {/* Preview Container */}
           <div className={cn(
             "bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden group/preview transition-all duration-500",
             viewMode === 'preview' ? "flex-1 scale-100" : "flex-1"
           )}>
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
             
             {activeScene ? (
               <div className="w-full h-full flex flex-col items-center justify-center relative">
                  <div className="w-full h-full relative z-10">
                     <CharacterRenderer 
                        color={activeScene.visualConfig.backgroundColor || "#22d3ee"} 
                        expression={activeScene.voiceConfig.emotion as any}
                        gesture="idle"
                        scale={1.3}
                     />
                     <AnimatePresence>
                        {activeScene.text && (
                          <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="absolute bottom-16 left-0 right-0 text-center px-12 pointer-events-none"
                          >
                             <p className="text-2xl md:text-3xl font-bold text-white drop-shadow-[0_2px_15px_rgba(0,0,0,0.8)] leading-relaxed">
                               {activeScene.text}
                             </p>
                          </motion.div>
                        )}
                     </AnimatePresence>
                  </div>
               </div>
             ) : (
               <div className="w-full h-full flex flex-col items-center justify-center opacity-20 transform scale-50">
                  <MonitorPlay size={120} />
                  <p className="text-sm font-bold uppercase tracking-widest mt-4">بانتظار المشهد...</p>
               </div>
             )}

             {/* Dynamic Overlays */}
             <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-6 opacity-0 group-hover/preview:opacity-100 transition-all py-4">
                <div className="flex items-center gap-4 bg-slate-900/80 backdrop-blur-md px-8 py-3 rounded-2xl border border-slate-700/50 shadow-2xl">
                   <button className="text-slate-400 hover:text-white transition-colors" onClick={() => setActiveSceneIndex(Math.max(0, activeSceneIndex - 1))}><ChevronRight size={24} /></button>
                   <button className="w-14 h-14 bg-cyan-500 rounded-2xl flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/30 hover:scale-110 active:scale-95 transition-all">
                      <Play size={32} fill="currentColor" />
                   </button>
                   <button className="text-slate-400 hover:text-white transition-colors" onClick={() => setActiveSceneIndex(Math.min(scenes.length - 1, activeSceneIndex + 1))}><ChevronLeft size={24} /></button>
                </div>
             </div>

             <div className="absolute top-6 left-6 flex items-center gap-2">
                <PreviewActionIcon icon={<Maximize2 size={16} />} />
                <PreviewActionIcon icon={<Volume2 size={16} />} />
             </div>
             
             {/* Grid Guides */}
             <div className="absolute inset-0 pointer-events-none opacity-10 transition-opacity group-hover/preview:opacity-30">
                <div className="h-px w-full bg-slate-500 absolute top-1/3" />
                <div className="h-px w-full bg-slate-500 absolute top-2/3" />
                <div className="w-px h-full bg-slate-500 absolute left-1/3" />
                <div className="w-px h-full bg-slate-500 absolute left-2/3" />
             </div>
           </div>

           {/* Editor Container */}
           <AnimatePresence>
             {viewMode === 'edit' && (
               <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "40%", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-slate-900/50 rounded-3xl border border-slate-800/60 flex flex-col overflow-hidden shadow-xl"
               >
                  <div className="h-12 border-b border-slate-800/50 flex items-center justify-between px-6 bg-slate-950/20">
                     <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-cyan-400/80">
                           <Type size={16} />
                           <span className="text-[10px] font-bold uppercase tracking-widest">محرر الحكاية</span>
                        </div>
                        <div className="h-4 w-px bg-slate-800" />
                        <span className="text-[9px] text-slate-500 font-bold">L: {activeScene?.text?.split('\n').length || 0} | W: {activeScene?.text?.split(' ').length || 0}</span>
                     </div>
                     <div className="flex items-center gap-1">
                        <EditorToolbarIcon icon={<Wand2 size={14} />} onClick={() => setIsAnalyzing(true)} tooltip="ذكاء اصطناعي" />
                        <EditorToolbarIcon icon={<List size={14} />} tooltip="تنسيق" />
                        <EditorToolbarIcon icon={<Plus size={14} />} tooltip="إضافة علامة" />
                     </div>
                  </div>
                  <div className="flex-1 flex overflow-hidden">
                     <div className="w-12 bg-slate-950/40 border-l border-slate-800/30 flex flex-col py-4 items-center gap-1 text-[9px] text-slate-700 font-mono">
                        {Array.from({ length: 15 }).map((_, i) => <span key={i}>{i + 1}</span>)}
                     </div>
                     <textarea 
                        className="flex-1 bg-transparent p-6 outline-none resize-none text-xl leading-relaxed text-slate-200 placeholder:text-slate-800 font-sans tracking-tight"
                        placeholder="ابدأ بكتابة نص المشهد هنا... وسوف تتحرك الشخصية مع كل حرف."
                        value={activeScene?.text || ""}
                        onChange={(e) => updateScene({ text: e.target.value })}
                     />
                  </div>
               </motion.div>
             )}
           </AnimatePresence>
        </main>

        {/* RIGHT SIDEBAR: Inspector (320px) */}
        <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col overflow-hidden z-40">
           <div className="p-6 pb-2">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-3">
                 <MousePointer2 size={24} className="text-cyan-400 shrink-0" />
                 المفتش الذكي
              </h2>
           </div>

           <div className="flex px-6 border-b border-slate-800/50 mt-4">
              <InspectorTab active={inspectorTab === 'main'} onClick={() => setInspectorTab('main')} label="الرئيسية" />
              <InspectorTab active={inspectorTab === 'audio'} onClick={() => setInspectorTab('audio')} label="الصوت" />
              <InspectorTab active={inspectorTab === 'visual'} onClick={() => setInspectorTab('visual')} label="المظهر" />
           </div>

           <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
              {inspectorTab === 'main' && (
                <>
                  <InspectorSection label="تعريف المشهد">
                     <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between">
                           <span className="text-[10px] font-bold text-slate-500 uppercase">ترتيب المشهد</span>
                           <span className="text-sm font-bold text-cyan-400">#{activeSceneIndex + 1}</span>
                        </div>
                        <div className="flex items-center justify-between">
                           <span className="text-[10px] font-bold text-slate-500 uppercase">حالة المراجعة</span>
                           <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[8px] font-bold uppercase border border-emerald-500/20">جاهز</span>
                        </div>
                        <button 
                           onClick={() => handleDeleteScene(activeScene!.id)}
                           className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-500/5 text-rose-500 border border-rose-500/10 rounded-xl text-[10px] font-bold hover:bg-rose-500 hover:text-white transition-all mt-2"
                        >
                           <Trash2 size={14} />
                           حذف المشهد الحالي
                        </button>
                     </div>
                  </InspectorSection>

                  <InspectorSection label="إعدادات الزمن">
                     <div className="space-y-4">
                        <SliderBlock label="مدة المشهد" value={activeScene?.duration || 5} min={1} max={60} unit="ثانية" 
                           onChange={v => updateScene({ duration: v })}
                        />
                     </div>
                  </InspectorSection>

                  <InspectorSection label="سلوك الشخصية">
                     <div className="grid grid-cols-2 gap-2">
                        <BehaviorCard label="تتبع النظر" active />
                        <BehaviorCard label="نبض الحياة" active />
                        <BehaviorCard label="تفاعل يدوي" />
                        <BehaviorCard label="إضاءة ذكية" active />
                     </div>
                  </InspectorSection>
                </>
              )}

              {inspectorTab === 'audio' && (
                <div className="space-y-8">
                   <InspectorSection label="محرك نطق النص">
                      <div className="space-y-6">
                         <SliderBlock label="سرعة النطق" value={activeScene?.voiceConfig.speed || 1} min={0.5} max={3} step={0.1} unit="x" 
                           onChange={v => updateScene({ voiceConfig: { ...activeScene!.voiceConfig, speed: v } })}
                         />
                         <SliderBlock label="درجة النبرة" value={activeScene?.voiceConfig.pitch || 1} min={0.5} max={2} step={0.1} unit="pt" 
                           onChange={v => updateScene({ voiceConfig: { ...activeScene!.voiceConfig, pitch: v } })}
                         />
                         <SliderBlock label="درجة الصوت" value={activeScene?.voiceConfig.volume || 1} min={0} max={1} step={0.1} unit="%" 
                           onChange={v => updateScene({ voiceConfig: { ...activeScene!.voiceConfig, volume: v } })}
                         />
                      </div>
                   </InspectorSection>

                   <InspectorSection label="النبرة العاطفية">
                      <div className="grid grid-cols-3 gap-2">
                         {['neutral', 'happy', 'angry', 'surprised', 'sad', 'thinking', 'mystery', 'calm', 'excited'].map(mood => (
                           <button 
                              key={mood}
                              onClick={() => updateScene({ voiceConfig: { ...activeScene!.voiceConfig, emotion: mood } })}
                              className={cn(
                                "flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all text-center",
                                activeScene?.voiceConfig.emotion === mood 
                                ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-400" 
                                : "bg-slate-950/40 border-slate-800 text-slate-500 hover:text-slate-300"
                              )}
                           >
                              <Smile size={16} />
                              <span className="text-[8px] font-bold uppercase truncate w-full">{mood}</span>
                           </button>
                         ))}
                      </div>
                   </InspectorSection>
                </div>
              )}
           </div>

           <div className="p-4 border-t border-slate-800 bg-slate-950/40">
              <button 
                onClick={handleAddScene}
                className="w-full flex items-center justify-center gap-3 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl border border-slate-700/50 shadow-lg transition-all active:scale-[0.98] group"
              >
                 <Plus size={20} className="text-cyan-400 group-hover:scale-125 transition-transform" />
                 <span className="font-bold text-sm">إضافة مشهد جديد</span>
              </button>
           </div>
        </aside>
      </div>

      {/* 3. BOTTOM TIMELINE (220px) */}
      <footer className="h-[220px] min-h-[220px] bg-slate-900 border-t border-slate-800 flex flex-col relative z-50">
         <div className="h-10 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/60 backdrop-blur-md">
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-2 text-slate-400">
                  <Clock size={14} />
                  <span className="text-xs font-mono font-bold">00:00:00:24</span>
               </div>
               <div className="h-4 w-px bg-slate-800" />
               <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-600 uppercase">التحجيم</span>
                  <input type="range" className="w-24 accent-cyan-500 h-1" />
               </div>
            </div>
            
            <div className="flex items-center gap-1.5 opacity-50">
               <div className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-[8px] font-bold">MUTE</div>
               <div className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-[8px] font-bold">SNAP</div>
            </div>
         </div>

         <div className="flex-1 flex overflow-hidden">
            {/* Tracks List */}
            <div className="w-16 lg:w-48 bg-slate-950/20 border-l border-slate-800 flex flex-col shrink-0">
               <TimelineTrack icon={<Layers />} label="المشاهد" color="cyan" />
               <TimelineTrack icon={<UserIcon />} label="الشخصية" color="blue" />
               <TimelineTrack icon={<Type />} label="النصوص" color="purple" />
               <TimelineTrack icon={<Music />} label="الصوت" color="emerald" />
            </div>

            {/* Tracks Content */}
            <div className="flex-1 overflow-x-auto relative bg-slate-950/10 custom-scrollbar-horizontal">
               {/* Time Rule */}
               <div className="h-8 border-b border-slate-800 relative bg-slate-950/30">
                  {Array.from({ length: 30 }).map((_, i) => (
                    <div 
                      key={i} 
                      className="absolute top-0 h-full border-l border-slate-800/40 flex items-end pb-1 pl-2"
                      style={{ left: `${i * 120}px` }}
                    >
                       <span className="text-[8px] text-slate-600 font-mono">{i}s</span>
                    </div>
                  ))}
               </div>

               {/* Scene Items Track */}
               <div className="h-[42px] border-b border-slate-800/20 flex items-center relative overflow-hidden">
                  {scenes.map((s, i) => (
                    <motion.div 
                       key={s.id}
                       onClick={() => setActiveSceneIndex(i)}
                       className={cn(
                          "h-[34px] mx-0.5 rounded-xl border flex items-center gap-2 px-3 transition-all cursor-pointer relative group",
                          activeSceneIndex === i 
                          ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.1)]" 
                          : "bg-slate-800/40 border-slate-800 text-slate-600 hover:bg-slate-800/60 hover:text-slate-400"
                       )}
                       style={{ width: `${s.duration * 40}px`, minWidth: '120px' }}
                    >
                       <div className="w-5 h-5 rounded-lg bg-slate-950/60 flex items-center justify-center text-[9px] font-bold border border-slate-800">{i + 1}</div>
                       <span className="text-[10px] font-bold truncate flex-1">{s.text || "بدون نص"}</span>
                       <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-800 p-0.5 rounded absolute -right-1 z-20">
                          <MoreVertical size={10} />
                       </div>
                    </motion.div>
                  ))}
                  
                  <button 
                     onClick={handleAddScene}
                     className="ml-2 w-10 h-8 rounded-xl bg-slate-900 border border-dashed border-slate-800 flex items-center justify-center text-slate-700 hover:text-cyan-400 hover:border-cyan-500/30 transition-all"
                  >
                     <Plus size={14} />
                  </button>
               </div>

               {/* Placeholder Tracks */}
               <div className="h-[42px] border-b border-slate-800/10 relative">
                  <div className="absolute inset-y-2 left-[400px] w-48 bg-blue-500/5 border border-blue-500/20 rounded-xl" />
                  <div className="absolute inset-y-2 left-[900px] w-32 bg-blue-500/5 border border-blue-500/20 rounded-xl" />
               </div>
               <div className="h-[42px] border-b border-slate-800/10 relative">
                  <div className="absolute inset-y-3 left-[150px] w-24 bg-purple-500/5 border border-purple-500/20 rounded-full" />
                  <div className="absolute inset-y-3 left-[600px] w-64 bg-purple-500/5 border border-purple-500/20 rounded-full" />
               </div>

               {/* Playhead */}
               <div className="absolute top-0 bottom-0 left-[120px] w-px bg-rose-500 z-50 shadow-[0_0_15px_rgba(244,63,94,0.4)]">
                 <div className="absolute -top-1 -left-[5px] w-[11px] h-[11px] bg-rose-500 rounded-full border-2 border-slate-950" />
               </div>
            </div>
         </div>
      </footer>

      {/* 4. GEMINI AI DIALOG */}
      <AnimatePresence>
        {isAnalyzing && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="absolute inset-0 bg-slate-950/80 backdrop-blur-lg"
               onClick={() => setIsAnalyzing(false)}
             />
             <motion.div 
               initial={{ scale: 0.9, opacity: 0, y: 40 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.9, opacity: 0, y: 40 }}
               className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.6)] relative z-10 flex flex-col"
             >
                <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-gradient-to-l from-purple-500/10 to-transparent">
                   <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-purple-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-purple-500/20">
                        <Sparkles size={32} />
                      </div>
                      <div>
                         <h3 className="text-2xl font-bold text-white">مساعد Gemini الذكي</h3>
                         <p className="text-slate-400 font-medium">تحويل النصوص الصعبة إلى تجارب بصرية مذهلة</p>
                      </div>
                   </div>
                   <button onClick={() => setIsAnalyzing(false)} className="w-12 h-12 rounded-full flex items-center justify-center bg-slate-800 text-slate-400 hover:text-white transition-all"><X size={24} /></button>
                </div>
                
                <div className="p-8 space-y-8">
                   <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">نص الفيديو الكامل</label>
                      <textarea 
                        className="w-full h-56 bg-slate-950 border border-slate-800 rounded-3xl p-6 outline-none focus:border-purple-500/50 text-lg leading-relaxed text-slate-200 transition-all custom-scrollbar"
                        placeholder="الصق نصك هنا... جيميني سيحلله ويقوم بتقسيمه لمشاهد، واختيار العواطف المناسبة، واقتراح خلفيات متناسقة."
                      />
                   </div>

                   <div className="flex gap-4">
                      <button className="flex-1 py-5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-3xl transition-all shadow-xl shadow-purple-600/20 active:scale-[0.98] flex items-center justify-center gap-3">
                         <Wand2 size={24} />
                         بدء التحليل السحري
                      </button>
                      <button className="px-10 py-5 bg-slate-800 text-slate-400 font-bold rounded-3xl hover:bg-slate-700 transition-all">إلغاء</button>
                   </div>
                </div>

                <div className="p-4 bg-slate-950/40 border-t border-slate-800 text-center">
                   <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">مدعوم بواسطة Google Gemini 1.5 Pro</p>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );

  // --------------------------------------------------------------------------
  // Internal Helpers
  // --------------------------------------------------------------------------
  function handleDeleteScene(id: string) {
    if (scenes.length <= 1) {
       toast.error("لا يمكن حذف المشهد الوحيد");
       return;
    }
    if (!confirm("هل أنت متأكد من حذف هذا المشهد؟")) return;
    firestoreService.deleteScene(projectId!, id);
    setActiveSceneIndex(Math.max(0, activeSceneIndex - 1));
  }
}

// ----------------------------------------------------------------------------
// Internal UI components
// ----------------------------------------------------------------------------
function ToolbarIcon({ icon, tooltip, onClick, active, success, disabled, className }: any) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-10 h-10 rounded-xl flex items-center justify-center transition-all relative group",
        active ? "bg-cyan-500/20 text-cyan-400" : "text-slate-500 hover:bg-slate-800 hover:text-white",
        success && "text-emerald-400 bg-emerald-500/10",
        disabled && "opacity-20 cursor-not-allowed grayscale",
        className
      )}
    >
      {icon}
      {success && <div className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />}
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-xl">
        {tooltip}
      </div>
    </button>
  );
}

function NavTab({ active, onClick, icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1.5 transition-all group relative",
        active ? "text-cyan-400" : "text-slate-600 hover:text-slate-400"
      )}
    >
      <div className={cn(
        "w-10 h-10 rounded-2xl flex items-center justify-center transition-all",
        active ? "bg-cyan-500/15 shadow-[0_0_20px_rgba(34,211,238,0.15)] border border-cyan-500/20" : "hover:bg-slate-800"
      )}>
        {React.cloneElement(icon as React.ReactElement, { size: 22 })}
      </div>
      <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
      {active && <motion.div layoutId="nav-active" className="absolute -right-6 w-1 h-6 bg-cyan-400 rounded-l-full" />}
    </button>
  );
}

function PreviewActionIcon({ icon }: any) {
  return (
    <button className="w-10 h-10 bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-xl">
       {icon}
    </button>
  );
}

function EditorToolbarIcon({ icon, onClick, tooltip }: any) {
  return (
    <button onClick={onClick} className="p-2 text-slate-600 hover:text-white transition-all relative group">
       {icon}
       <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-900 text-[8px] text-white rounded opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap font-bold">
          {tooltip}
       </div>
    </button>
  );
}

function InspectorTab({ active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all relative",
        active ? "text-cyan-400" : "text-slate-600 hover:text-slate-400"
      )}
    >
      {label}
      {active && <motion.div layoutId="insp-active" className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400" />}
    </button>
  );
}

function InspectorSection({ label, children }: any) {
  return (
    <section className="space-y-4">
      <h3 className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">{label}</h3>
      {children}
    </section>
  );
}

function SliderBlock({ label, value, min, max, step = 1, unit = "", onChange }: any) {
  return (
    <div className="space-y-3">
       <div className="flex justify-between items-center px-1">
          <label className="text-[10px] text-slate-500 font-bold uppercase">{label}</label>
          <span className="text-[10px] text-cyan-400 font-mono font-bold">{value}{unit}</span>
       </div>
       <input 
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="w-full h-1 bg-slate-800 rounded-full appearance-none accent-cyan-500 outline-none"
       />
    </div>
  );
}

function BehaviorCard({ label, active }: any) {
  return (
    <div className={cn(
      "p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all cursor-pointer",
      active ? "bg-cyan-500/5 border-cyan-500/20 text-cyan-400" : "bg-slate-950/40 border-slate-800 text-slate-600 hover:border-slate-700"
    )}>
       <div className={cn("w-2 h-2 rounded-full", active ? "bg-cyan-500 animate-pulse" : "bg-slate-800")} />
       <span className="text-[8px] font-bold uppercase tracking-wider">{label}</span>
    </div>
  );
}

function TimelineTrack({ icon, label, color }: any) {
  return (
    <div className="h-[42px] border-b border-slate-800/10 flex items-center px-4 gap-3 text-slate-500 group hover:bg-slate-800/20 transition-colors">
       <div className={cn("w-5 h-5 flex items-center justify-center transition-all group-hover:scale-110", `text-${color}-500`)}>{icon}</div>
       <span className="text-[9px] font-bold uppercase tracking-widest hidden lg:block">{label}</span>
    </div>
  );
}

// Asset Library Sub-sections
function TextLibrary() {
  return (
    <div className="space-y-6">
       <div className="space-y-3">
          <span className="text-[10px] text-slate-600 font-bold uppercase">أنماط العناوين</span>
          <div className="grid grid-cols-1 gap-2">
             <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl hover:border-cyan-500/30 transition-all cursor-move group">
                <span className="text-lg font-bold block mb-1">عنوان رئيسي</span>
                <span className="text-[8px] text-slate-600 uppercase font-mono">PRO FONT • BOLD</span>
             </div>
             <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl hover:border-cyan-500/30 transition-all cursor-move group">
                <span className="text-sm font-semibold block mb-1 text-slate-300">عنوان فرعي أنيق</span>
                <span className="text-[8px] text-slate-600 uppercase font-mono">INTER • SEMIBOLD</span>
             </div>
          </div>
       </div>
    </div>
  );
}

function AssetsLibrary() {
  return (
    <div className="grid grid-cols-2 gap-3">
       {Array.from({ length: 6 }).map((_, i) => (
         <div key={i} className="aspect-square bg-slate-950/40 border border-slate-800 rounded-2xl flex items-center justify-center hover:border-cyan-500/30 transition-all cursor-pointer group">
            <Box size={24} className="text-slate-800 group-hover:text-cyan-400 group-hover:scale-110 transition-all" />
         </div>
       ))}
    </div>
  );
}
