import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ParentDashboardView from './components/ParentDashboardView';
import AcademicView from './components/AcademicView';
import ChatView from './components/ChatView';
import TeacherView from './components/TeacherView';
import DevGuideView from './components/DevGuideView';
import LoginView from './components/LoginView';
import { Student } from './types';
import { mockStudents } from './mockData';
import { motion, AnimatePresence } from 'motion/react';
import { seedInitialMockDataLocally } from './firebase';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authenticatedRole, setAuthenticatedRole] = useState<'parent' | 'teacher'>('parent');
  const [currentUserRole, setCurrentUserRole] = useState<'parent' | 'teacher'>('parent');
  const [activeStudent, setActiveStudent] = useState<Student>(mockStudents[0]);
  const [currentView, setCurrentView] = useState<string>('parentDashboard');
  const [showRoleToast, setShowRoleToast] = useState<string | null>(null);

  // Manage Dark/Light initial themes and Database Initial Seed
  useEffect(() => {
    // Standard default light theme setup
    document.documentElement.classList.add('light');
    
    // Seed database if empty so layout runs instantly
    seedInitialMockDataLocally();
  }, []);

  const handleLoginSuccess = (role: 'parent' | 'teacher', userName: string) => {
    setIsAuthenticated(true);
    setAuthenticatedRole(role);
    setCurrentUserRole(role);
    setCurrentView(role === 'parent' ? 'parentDashboard' : 'teacherDashboard');
    setShowRoleToast(`Bem-vindo, ${userName}! Acessando como ${role === 'parent' ? 'Responsável' : 'Professora'}.`);
    setTimeout(() => setShowRoleToast(null), 4000);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthenticatedRole('parent');
    setCurrentUserRole('parent');
    setShowRoleToast(null);
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-[#f8f9ff] text-[#0b1c30] dark:bg-slate-950 dark:text-slate-100 min-h-screen flex font-body-md antialiased relative selection:bg-[#fcd400]/30 transition-colors duration-300">
      
      {/* Sidebar navigation */}
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeStudent={activeStudent}
        setActiveStudent={setActiveStudent}
        currentUserRole={currentUserRole}
        setCurrentUserRole={setCurrentUserRole}
        onLogout={handleLogout}
        authenticatedRole={authenticatedRole}
      />

      {/* Main Layout containing content pane */}
      <div className="flex-grow md:ml-64 flex flex-col min-h-screen">
        
        {/* Top bar header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-[#e5eeff] dark:border-slate-800 flex justify-between items-center px-6 md:px-10 sticky top-0 z-30 shadow-xs transition-colors duration-300">
          
          <div className="flex items-center gap-3">
            {/* Quick Mobile role badge indicator */}
            <span className="text-sm font-bold text-[#031636] dark:text-[#b6c6f0] capitalize md:hidden">
              EDULink ({currentUserRole === 'parent' ? 'Responsável' : 'Professora'})
            </span>
            <div className="hidden md:flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className={currentView.startsWith('parent') || currentView === 'teacherDashboard' ? 'text-[#031636] dark:text-[#fcd400] font-bold border-b-2 border-[#031636] dark:border-[#fcd400] pb-1' : ''}>
                Início
              </span>
              <span className={currentView === 'academic' ? 'text-[#031636] dark:text-[#fcd400] font-bold border-b-2 border-[#031636] dark:border-[#fcd400] pb-1' : ''}>
                Acadêmico
              </span>
              <span className={currentView === 'chat' ? 'text-[#031636] dark:text-[#fcd400] font-bold border-b-2 border-[#031636] dark:border-[#fcd400] pb-1' : ''}>
                Mensagens
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Custom Interactive Quick Student Badge for top-bar */}
            {currentUserRole === 'parent' && (
              <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-100 dark:border-slate-800 select-none">
                <div className="w-1.5 h-1.5 rounded-full bg-[#fcd400]" />
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Aluno: {activeStudent.name}</span>
              </div>
            )}

            {/* Notification triggers */}
            <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 dark:text-slate-400 transition-colors">
              <span className="material-symbols-outlined text-[20px]">notifications</span>
            </button>
            <button
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 dark:text-slate-400 transition-colors"
              onClick={() => document.documentElement.classList.toggle('dark')}
              title="Alternar Tema"
            >
              <span className="material-symbols-outlined text-[20px]">contrast</span>
            </button>
            
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 dark:border-slate-700 overflow-hidden shadow-xs">
              <img
                alt="Profile Avatar"
                className="w-full h-full object-cover"
                src={currentUserRole === 'parent' 
                  ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdTsBpNqB5vJLYq5ukz-ucjHfRIY9tT77qje3nWAHDpNKCwAmRBsAVzKD0eoTXOs-KLYGuS5PTdGs7ah5VuBJ6cdYBFZl3xT-QFZu3Cs52wzxZLmGpGmXxcBfjFVPeupdQEiAnEDK81FokgLDdejKP-edu5kmbOuvXDs7jub9JRAABkS6m4Zv7kO7ndsjBpPLbmLF1N92N_dagKUcx2OMA_--FbZejV00-M9IA-QbHiEomsEFF9CuXUnqZ_5Cm5hQDjt7LpZOh6js'
                  : 'https://lh3.googleusercontent.com/aida-public/AB6AXuAt6TmlyrxcyiroLAMINscDosmT05c4rmGJZ-QywIfGt0Mn4deSjZ60yBiFqc2X_OZTojMDnthTcc3HdrVLWsOvONb47EK4fl8_2CEmJd7Ic4X7xhYNiCUAON1mSOyfRBnfA6iGB0SUW_XjbJw03MI6GcUgs6UDVETHKG9O-pS1gDi2DJKaoFY3jWsyYFbQxSfr2HmHSTBLaG8ZRYrmP0YHGCSTwkLl1jmZ5_DA_LvT9_gA_Txut5u9AmY2Q_-5nyJWmrsWZlUtV8c'
                }
              />
            </div>
          </div>

        </header>

        {/* Navigation role notifications system */}
        <AnimatePresence>
          {showRoleToast && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-20 left-1/2 -translate-x-1/2 bg-[#fcd400] text-[#031636] font-bold text-xs p-3 rounded-full shadow-lg border border-yellow-400 z-50 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">notifications_active</span>
              <span>{showRoleToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main interactive viewport canvas */}
        <main className="flex-grow p-6 md:p-10">
          <AnimatePresence mode="wait">
            {currentView === 'parentDashboard' && currentUserRole === 'parent' && (
              <ParentDashboardView key="parent_dash" activeStudent={activeStudent} setView={setCurrentView} />
            )}
            {currentView === 'academic' && currentUserRole === 'parent' && (
              <AcademicView key="academic_view" activeStudent={activeStudent} />
            )}
            {currentView === 'chat' && (
              <ChatView key="chat_view" currentUserRole={currentUserRole} activeStudent={activeStudent} />
            )}
            {currentView === 'teacherDashboard' && currentUserRole === 'teacher' && (
              <TeacherView key="teacher_dash" />
            )}
            {currentView === 'settings_and_guide' && (
              <DevGuideView key="guide_view" />
            )}
          </AnimatePresence>
        </main>

        {/* Mobile quick actions navbar */}
        <nav className="fixed bottom-0 left-0 w-full z-45 bg-[#031636] border-t border-white/5 py-2.5 flex justify-around items-center text-white md:hidden font-semibold">
          <button
            onClick={() => {
              setCurrentView(currentUserRole === 'parent' ? 'parentDashboard' : 'teacherDashboard');
            }}
            className={`flex flex-col items-center gap-0.5 text-[9px] ${
              currentView === 'parentDashboard' || currentView === 'teacherDashboard' ? 'text-[#fcd400]' : 'text-slate-300'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            <span>Início</span>
          </button>
          
          {currentUserRole === 'parent' && (
            <button
              onClick={() => setCurrentView('academic')}
              className={`flex flex-col items-center gap-0.5 text-[9px] ${
                currentView === 'academic' ? 'text-[#fcd400]' : 'text-slate-300'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">school</span>
              <span>Acadêmico</span>
            </button>
          )}

          <button
            onClick={() => setCurrentView('chat')}
            className={`flex flex-col items-center gap-0.5 text-[9px] ${
              currentView === 'chat' ? 'text-[#fcd400]' : 'text-slate-300'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">chat</span>
            <span>Mensagens</span>
          </button>

          <button
            onClick={() => setCurrentView('settings_and_guide')}
            className={`flex flex-col items-center gap-0.5 text-[9px] ${
              currentView === 'settings_and_guide' ? 'text-[#fcd400]' : 'text-slate-300'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">terminal</span>
            <span>Conectar BD</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex flex-col items-center gap-0.5 text-[9px] text-red-400"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Sair</span>
          </button>
        </nav>

        {/* FLOATING ACTION ACTION BUTTON (FAB) (Only shown on parent home view) */}
        {currentView === 'parentDashboard' && currentUserRole === 'parent' && (
          <button
            onClick={() => setCurrentView('chat')}
            className="fixed bottom-20 right-6 md:bottom-8 md:right-8 w-14 h-14 bg-[#fcd400] text-[#031636] rounded-2xl shadow-xl flex items-center justify-center hover:rotate-12 transition-transform active:scale-95 z-40 group"
            title="Enviar mensagem rápida"
          >
            <span className="material-symbols-outlined text-[28px] font-bold group-hover:scale-110 transition-transform">chat</span>
          </button>
        )}

      </div>
    </div>
  );
}
