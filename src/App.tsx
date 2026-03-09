import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, Briefcase, Bot, LogOut, Menu, X, ChevronRight, LayoutDashboard } from 'lucide-react';
import Auth from './components/Auth';
import StudentHub from './components/StudentHub';
import ExpertHub from './components/ExpertHub';
import AIPrometheus from './components/AIPrometheus';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Module = 'student' | 'expert' | 'prometheus';

export default function App() {
  const [user, setUser] = useState<{ name: string; type: 'student' | 'professional' } | null>(null);
  const [activeModule, setActiveModule] = useState<Module>('student');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [studentAnalysis, setStudentAnalysis] = useState<any>(null);
  const [expertAnalysis, setExpertAnalysis] = useState<any>(null);

  if (!user) {
    return <Auth onLogin={(u) => {
      setUser(u);
      setActiveModule(u.type === 'student' ? 'student' : 'expert');
    }} />;
  }

  const navItems = [
    { id: 'student', label: 'Student Hub', icon: GraduationCap, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { id: 'expert', label: 'Expert Hub', icon: Briefcase, color: 'text-rose-400', bg: 'bg-rose-400/10' },
    { id: 'prometheus', label: 'AI Prometheus', icon: Bot, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  ];

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="relative z-20 bg-white/5 backdrop-blur-xl border-r border-white/10 flex flex-col"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-rose-500 flex items-center justify-center flex-shrink-0">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          {sidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold text-xl tracking-tight text-white"
            >
              CareerPath <span className="text-blue-400">AI</span>
            </motion.span>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id as Module)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all group relative",
                activeModule === item.id 
                  ? "bg-white/10 text-white shadow-lg" 
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className={cn("w-6 h-6", activeModule === item.id ? item.color : "text-slate-500 group-hover:text-slate-300")} />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
              {activeModule === item.id && (
                <motion.div 
                  layoutId="active-nav"
                  className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className={cn("flex items-center gap-3 p-3 rounded-xl bg-white/5 mb-4", !sidebarOpen && "justify-center")}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
              {user.name[0]}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{user.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.type}</p>
              </div>
            )}
          </div>
          <button 
            onClick={() => setUser(null)}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all",
              !sidebarOpen && "justify-center"
            )}
          >
            <LogOut className="w-6 h-6" />
            {sidebarOpen && <span className="font-medium">Sign Out</span>}
          </button>
        </div>

        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white/10 border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all z-30 backdrop-blur-md"
        >
          {sidebarOpen ? <ChevronRight className="w-4 h-4 rotate-180" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto bg-[#0F172A]">
        {/* Background Gradients */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-rose-500/5 blur-[120px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto p-8 relative z-10">
          <header className="mb-12">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4 mb-2"
            >
              <div className={cn("p-2 rounded-lg", navItems.find(i => i.id === activeModule)?.bg)}>
                {React.createElement(navItems.find(i => i.id === activeModule)!.icon, { className: cn("w-5 h-5", navItems.find(i => i.id === activeModule)?.color) })}
              </div>
              <h1 className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em]">
                {navItems.find(i => i.id === activeModule)?.label}
              </h1>
            </motion.div>
            <h2 className="text-4xl font-bold text-white tracking-tight">
              {activeModule === 'student' && "Academic Analysis Engine"}
              {activeModule === 'expert' && "Professional Strategy Hub"}
              {activeModule === 'prometheus' && "Conversational Intelligence"}
            </h2>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeModule === 'student' && <StudentHub onAnalysisComplete={setStudentAnalysis} initialAnalysis={studentAnalysis} />}
              {activeModule === 'expert' && <ExpertHub onAnalysisComplete={setExpertAnalysis} initialAnalysis={expertAnalysis} />}
              {activeModule === 'prometheus' && <AIPrometheus context={{ user, studentAnalysis, expertAnalysis }} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
