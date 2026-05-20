import { Student } from '../types';
import { mockStudents } from '../mockData';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  activeStudent: Student;
  setActiveStudent: (student: Student) => void;
  currentUserRole: 'parent' | 'teacher';
  setCurrentUserRole: (role: 'parent' | 'teacher') => void;
  onLogout: () => void;
  authenticatedRole: 'parent' | 'teacher';
}

export default function Sidebar({
  currentView,
  setCurrentView,
  activeStudent,
  setActiveStudent,
  currentUserRole,
  setCurrentUserRole,
  onLogout,
  authenticatedRole
}: SidebarProps) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <aside className="hidden md:flex flex-col h-full w-64 p-5 border-r border-outline-variant dark:border-outline bg-[#031636] text-white fixed left-0 top-0 bottom-0 z-40">
      {/* Brand Logo */}
      <div className="flex items-center gap-2 mb-6">
        <svg width="120" height="36" viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg" className="h-9 w-auto">
          <text x="10" y="42" fontFamily="'Hanken Grotesk', sans-serif" fontWeight="800" fontSize="32" fill="#ffffff">
            EDU<tspan fill="#fcd400">link</tspan>
          </text>
          <path d="M160 18 L172 27 L160 36" stroke="#fcd400" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* Role Switcher Pills */}
      {authenticatedRole === 'teacher' && (
        <div className="grid grid-cols-2 p-1 bg-[#1a2b4c] rounded-lg mb-6 text-xs text-center border border-white/5">
          <button
            onClick={() => {
              setCurrentUserRole('parent');
              setCurrentView('parentDashboard');
            }}
            className={`py-1.5 rounded-md font-medium transition-all ${
              currentUserRole === 'parent' ? 'bg-[#fcd400] text-[#031636]' : 'text-slate-300 hover:text-white'
            }`}
          >
            Responsável
          </button>
          <button
            onClick={() => {
              setCurrentUserRole('teacher');
              setCurrentView('teacherDashboard');
            }}
            className={`py-1.5 rounded-md font-medium transition-all ${
              currentUserRole === 'teacher' ? 'bg-[#fcd400] text-[#031636]' : 'text-slate-300 hover:text-white'
            }`}
          >
            Professor
          </button>
        </div>
      )}

      {/* Conditional Active Student Dropdown for Parent Portal */}
      {currentUserRole === 'parent' && (
        <div className="relative mb-6">
          <div
            onClick={() => setShowPicker(!showPicker)}
            className="p-3 bg-[#1a2b4c] rounded-xl border border-white/10 hover:border-[#fcd400]/40 transition-colors cursor-pointer shadow-sm relative group"
          >
            <div className="flex items-center gap-3">
              <img
                alt={activeStudent.name}
                className="w-10 h-10 rounded-full border-2 border-[#fcd400] object-cover"
                src={activeStudent.avatarUrl}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-[#fcd400]">{activeStudent.name}</p>
                <p className="text-[10px] text-slate-300 truncate">{activeStudent.grade}</p>
              </div>
              <span className={`material-symbols-outlined text-slate-400 select-none text-[18px] transition-transform duration-200 ${showPicker ? 'rotate-180' : ''}`}>
                keyboard_arrow_down
              </span>
            </div>
          </div>

          <AnimatePresence>
            {showPicker && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute left-0 right-0 mt-2 bg-[#1a2b4c] border border-white/15 rounded-xl shadow-xl overflow-hidden z-50 text-white"
              >
                <div className="p-2 border-b border-white/5 bg-[#14233e] text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Selecione o Estudante
                </div>
                {mockStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => {
                      setActiveStudent(student);
                      setShowPicker(false);
                    }}
                    className={`w-full p-3 flex items-center gap-3 text-left transition-colors hover:bg-white/10 ${
                      activeStudent.id === student.id ? 'bg-white/5 border-l-4 border-[#fcd400]' : ''
                    }`}
                  >
                    <img
                      src={student.avatarUrl}
                      alt={student.name}
                      className="w-8 h-8 rounded-full border border-white/20 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold truncate text-[#fcd400]">{student.name}</p>
                      <p className="text-[9px] text-slate-300 truncate">{student.grade}</p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Sidebar Navigation Options */}
      <nav className="flex-1 space-y-1">
        {currentUserRole === 'parent' ? (
          <>
            <button
              onClick={() => setCurrentView('parentDashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                currentView === 'parentDashboard'
                  ? 'bg-[#fcd400]/10 text-[#fcd400]'
                  : 'text-slate-300 hover:bg-[#1a2b4c] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">home</span>
              <span>Início / Dashboard</span>
            </button>
            <button
              onClick={() => setCurrentView('academic')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                currentView === 'academic'
                  ? 'bg-[#fcd400]/10 text-[#fcd400]'
                  : 'text-slate-300 hover:bg-[#1a2b4c] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">school</span>
              <span>Vida Acadêmica</span>
            </button>
            <button
              onClick={() => setCurrentView('chat')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                currentView === 'chat'
                  ? 'bg-[#fcd400]/10 text-[#fcd400]'
                  : 'text-slate-300 hover:bg-[#1a2b4c] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">chat</span>
              <span>Mensagens / Chat</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setCurrentView('teacherDashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                currentView === 'teacherDashboard'
                  ? 'bg-[#fcd400]/10 text-[#fcd400]'
                  : 'text-slate-300 hover:bg-[#1a2b4c] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">dashboard</span>
              <span>Painel do Professor</span>
            </button>
            <button
              onClick={() => setCurrentView('chat')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                currentView === 'chat'
                  ? 'bg-[#fcd400]/10 text-[#fcd400]'
                  : 'text-slate-300 hover:bg-[#1a2b4c] hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">chat</span>
              <span>Mensagens / Chat</span>
            </button>
          </>
        )}
      </nav>

      {/* Bottom Footer Actions */}
      <div className="pt-4 border-t border-white/5 space-y-1">
        <button
          onClick={() => setCurrentView('settings_and_guide')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            currentView === 'settings_and_guide'
              ? 'bg-[#fcd400]/10 text-[#fcd400]'
              : 'text-slate-300 hover:bg-[#1a2b4c] hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">database</span>
          <span>Guia do Dev (BD/Login)</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-[12px] text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
