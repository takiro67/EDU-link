import { useState, useEffect } from 'react';
import { Student, GradeItem } from '../types';
import { subscribeToGrades } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

interface ParentDashboardViewProps {
  activeStudent: Student;
  setView: (view: string) => void;
}

export default function ParentDashboardView({ activeStudent, setView }: ParentDashboardViewProps) {
  // Calendar interactions
  const [selectedDay, setSelectedDay] = useState<number>(12);
  const [grades, setGrades] = useState<GradeItem[]>([]);

  // Subscribe to real-time grades from Firestore
  useEffect(() => {
    const unsub = subscribeToGrades(activeStudent.id, (loaded) => {
      setGrades(loaded);
    });
    return () => unsub();
  }, [activeStudent.id]);

  // Checklist state
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Assinar autorização passeio escolar', checked: false },
    { id: 2, text: 'Pagamento Mensalidade Outubro/2026', checked: false },
    { id: 3, text: 'Comprar materiais de laboratório de Ciências', checked: true }
  ]);

  const pendingCount = tasks.filter(t => !t.checked).length;

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, checked: !t.checked } : t));
  };

  // Static school calendar dates for display
  const daysInMonth = Array.from({ length: 28 }, (_, i) => i + 1);

  // Quick helper to fetch date specific agenda
  const getAgendaForDay = (day: number) => {
    if (day === 12) return { title: 'Prova de Matemática', desc: '12 de Outubro • 08:30', border: 'border-l-secondary-container' };
    if (day === 19) return { title: 'Entrega de Redação', desc: '19 de Outubro • 23:59', border: 'border-l-indigo-600' };
    return { title: 'Atividades regulares recomendadas', desc: `Dia ${day} de Outubro • Normal`, border: 'border-l-slate-400' };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Welcome Message Card */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-outline-variant dark:border-outline shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-[#031636] dark:text-[#b6c6f0] font-headline-md tracking-tight">
            Olá, Responsável de {activeStudent.name}!
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Aqui está a visão geral e atividades de seu filho para hoje.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setView('chat')}
            className="flex items-center gap-2 bg-[#031636] active:scale-95 text-white dark:bg-[#1a2b4c] px-4 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-all border border-transparent shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">forum</span>
            Falar com Professores
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* School Calendar Column (Span 8) */}
        <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
          <div className="p-5 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 border-b border-outline-variant dark:border-outline">
            <h3 className="font-bold text-lg text-slate-800 dark:text-[#b6c6f0] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#031636] dark:text-slate-400">calendar_month</span>
              Calendário de Atividades
            </h3>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="p-1 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors">
                <span className="material-symbols-outlined text-sm">chevron_left</span>
              </span>
              <span>Outubro 2026</span>
              <span className="p-1 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors">
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </span>
            </div>
          </div>

          <div className="p-5">
            {/* Week Headers */}
            <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 dark:text-slate-500 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>Dom</div>
              <div>Seg</div>
              <div>Ter</div>
              <div>Qua</div>
              <div>Qui</div>
              <div>Sex</div>
              <div>Sab</div>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {/* Offset block dummy days */}
              <div className="aspect-square flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm">26</div>
              <div className="aspect-square flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm">27</div>
              <div className="aspect-square flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm">28</div>
              <div className="aspect-square flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm">29</div>
              <div className="aspect-square flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm">30</div>
              <div className="aspect-square flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm">1</div>
              <div className="aspect-square flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm">2</div>

              {daysInMonth.map(day => {
                const isSelected = selectedDay === day;
                const isSpecial = day === 12 || day === 19 || day === 15;
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-semibold transition-all relative ${
                      isSelected
                        ? 'bg-[#fcd400] text-[#031636] scale-105 shadow-md font-bold'
                        : isSpecial
                        ? 'hover:bg-slate-100 dark:hover:bg-slate-800 text-[#031636] dark:text-[#b6c6f0] border border-dashed border-[#fcd400]'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span>{day}</span>
                    {isSpecial && !isSelected && (
                      <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#fcd400]"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Agenda Footer for Selected Date */}
          <div className="bg-slate-50 dark:bg-slate-800/20 p-4 border-t border-outline-variant dark:border-outline grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`p-3 bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-xl flex items-center gap-3 border-l-4 ${getAgendaForDay(selectedDay).border}`}>
              <div>
                <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold">Compromisso Escolar</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{getAgendaForDay(selectedDay).title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{getAgendaForDay(selectedDay).desc}</p>
              </div>
            </div>
            <div className="p-3 bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-xl flex items-center gap-3 border-l-4 border-l-emerald-500">
              <div>
                <p className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-semibold">Cardápio do Almoço</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Arroz, Feijão, Frango Grelhado</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Fruta de sobremesa</p>
              </div>
            </div>
          </div>
        </section>

        {/* Sidebar Widgets Column (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Faltas component */}
          <section className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-outline-variant dark:border-outline shadow-sm border-t-4 border-t-[#fcd400]">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-md font-bold text-slate-800 dark:text-slate-200">Frequência Total</h4>
              <span className="text-2xl font-black text-[#031636] dark:text-[#b6c6f0]">95.4%</span>
            </div>
            {/* Visual Attendance Indicators row */}
            <div className="flex gap-2 mb-3">
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm" title="Presente"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm" title="Presente"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm" title="Presente"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm" title="Presente"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-red-500 shadow-sm" title="Falta Justificada"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm" title="Presente"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-amber-500 shadow-sm" title="Atraso Tolerado"></div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Total do mês: <span className="font-bold text-red-500">2 ausências justificadas</span>
            </p>
          </section>

          {/* Últimas Notas */}
          <section className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-outline-variant dark:border-outline shadow-sm border-t-4 border-t-[#fcd400] flex flex-col">
            <h4 className="text-md font-bold text-slate-800 dark:text-slate-200 mb-3">Últimas Avaliações</h4>
            <div className="space-y-4 flex-1">
              {grades.map((item, index) => (
                <div key={index} className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800 pb-2 last:border-b-0 last:pb-0">
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.discipline}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">Bimestre Regular</p>
                  </div>
                  <span className={`text-lg font-bold ${item.media >= 6 ? 'text-[#031636] dark:text-emerald-500' : 'text-red-500'}`}>
                    {item.media.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={() => setView('academic')}
              className="w-full mt-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white border border-outline-variant dark:border-outline rounded-xl font-semibold text-xs hover:bg-[#fcd400] hover:text-[#031636] hover:border-transparent transition-all shadow-xs"
            >
              Ver Boletim Completo
            </button>
          </section>

          {/* Checklist Pendências */}
          <section className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-outline-variant dark:border-outline shadow-sm border-t-4 border-t-[#fcd400]">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-md font-bold text-slate-800 dark:text-slate-200">Pendências Acadêmicas</h4>
              <span className="bg-[#fcd400] text-[#031636] font-bold text-xs px-2.5 py-0.5 rounded-full shadow-xs">
                {pendingCount}
              </span>
            </div>
            <div className="space-y-3">
              {tasks.map(task => (
                <label key={task.id} className="flex items-start gap-3 cursor-pointer group select-none">
                  <input
                    type="checkbox"
                    checked={task.checked}
                    onChange={() => toggleTask(task.id)}
                    className="rounded text-[#031636] focus:ring-[#fcd400] focus:ring-offset-0 mt-0.5 w-[18px] h-[18px] border-slate-300 cursor-pointer"
                  />
                  <span className={`text-xs font-medium transition-colors ${
                    task.checked ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300 group-hover:text-[#031636] dark:group-hover:text-white'
                  }`}>
                    {task.text}
                  </span>
                </label>
              ))}
            </div>
          </section>

        </div>
      </div>
    </motion.div>
  );
}
