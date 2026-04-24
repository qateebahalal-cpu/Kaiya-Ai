import React, { useEffect, useState } from 'react';
import { firestoreService } from '../services/firestoreService';
import { Project } from '../types';
import { Plus, Play, MoreVertical, Clock, Film, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      const data = await firestoreService.getProjects();
      setProjects(data);
      setLoading(false);
    };
    fetchProjects();
  }, []);

  const handleCreateProject = async () => {
    const title = prompt("اسم المشروع الجديد:");
    if (!title) return;

    try {
      const projectId = await firestoreService.createProject({
        title,
        status: 'draft',
        template: 'default',
        quality: '1080p',
        language: 'ar',
      });
      if (projectId) {
        window.location.href = `/studio/${projectId}`;
      }
    } catch (error) {
      console.error("Error creating project:", error);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المشروع نهائياً؟")) return;
    try {
      await firestoreService.deleteProject(id);
      setProjects(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error("Delete project failed:", error);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto" dir="rtl">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 text-center sm:text-right">مشاريعك</h1>
          <p className="text-slate-400 text-sm md:text-base text-center sm:text-right">إدارة وإنشاء فيديوهاتك التفاعلية</p>
        </div>
        <button
          onClick={handleCreateProject}
          className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 active:scale-95"
        >
          <Plus size={20} />
          <span>مشروع جديد</span>
        </button>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-slate-900/50 rounded-2xl h-64 animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-3xl p-20 text-center">
          <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
            <Film size={40} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">لا توجد مشاريع حتى الآن</h2>
          <p className="text-slate-400 mb-8">ابدأ بإنشاء مشروعك الأول الآن!</p>
          <button
            onClick={handleCreateProject}
            className="text-cyan-400 font-bold hover:underline"
          >
            اضغط هنا للبدء
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-cyan-500/50 transition-all shadow-xl"
            >
              <div className="aspect-video bg-slate-800 relative overflow-hidden">
                {project.thumbnailPath ? (
                  <img src={project.thumbnailPath} alt={project.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-700">
                     <Film size={60} />
                  </div>
                )}
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <Link
                    to={`/studio/${project.id}`}
                    className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-slate-950 hover:scale-110 transition-transform"
                  >
                    <Play size={24} fill="currentColor" />
                  </Link>
                </div>
              </div>
              
              <div className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-bold text-white text-lg group-hover:text-cyan-400 transition-colors">
                    {project.title}
                  </h3>
                  <button 
                    onClick={() => handleDeleteProject(project.id)}
                    className="text-slate-500 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    <span>منذ {new Date(project.updatedAt?.toDate?.() || project.updatedAt).toLocaleDateString('ar-SA')}</span>
                  </div>
                  <div className="px-2 py-0.5 bg-slate-800 rounded text-xs">
                    {project.status === 'draft' ? 'مسودة' : 'مكتمل'}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
