import React, { useState, useEffect } from 'react';
import { mockAssignedClasses, mockRecentActivity } from '../mockData';
import { motion, AnimatePresence } from 'motion/react';
import { ClassInfo, Student, GradeItem, MedicalCertificate } from '../types';
import { 
  subscribeToStudents, 
  subscribeToBroadcasts, 
  subscribeToCertificates, 
  updateStudentGradesInFirebase, 
  updateCertificateStatusInFirebase, 
  publishBroadcastToFirebase 
} from '../firebase';

export default function TeacherView() {
  const [classes, setClasses] = useState<ClassInfo[]>(mockAssignedClasses);
  const [announcementText, setAnnouncementText] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassGradElement, setNewClassGradElement] = useState('8º Ano - Química');

  // Real-time states
  const [students, setStudents] = useState<Student[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [allCertificates, setAllCertificates] = useState<any[]>([]);

  // Grades entry local form state
  const [showGradesModal, setShowGradesModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState('Matemática');
  const [inputN1, setInputN1] = useState('8.0');
  const [inputN2, setInputN2] = useState('8.5');
  const [inputFaltas, setInputFaltas] = useState('0');
  const [isSavingGrades, setIsSavingGrades] = useState(false);

  // Subscribe to students and activity updates on startup
  useEffect(() => {
    const unsubStudents = subscribeToStudents((loaded) => {
      setStudents(loaded);
      if (loaded.length > 0 && !selectedStudentId) {
        setSelectedStudentId(loaded[0].id);
      }
    });

    const unsubBroadcasts = subscribeToBroadcasts((loaded) => {
      setActivities(loaded);
    });

    return () => {
      unsubStudents();
      unsubBroadcasts();
    };
  }, []);

  // Monitor certificate approvals for all registered students
  useEffect(() => {
    if (students.length === 0) return;

    const unsubs = students.map(student => {
      return subscribeToCertificates(student.id, (certs) => {
        setAllCertificates(prev => {
          const filtered = prev.filter(c => c.studentId !== student.id);
          const mapped = certs.map(c => ({
            ...c,
            studentId: student.id,
            studentName: student.name
          }));
          return [...filtered, ...mapped].sort((a, b) => b.id.localeCompare(a.id));
        });
      });
    });

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [students]);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText.trim()) return;

    setIsBroadcasting(true);
    const newBroadcast = {
      id: `act_${Date.now()}`,
      type: 'warning' as const,
      content: `Profª Sarah enviou um aviso: "${announcementText}"`,
      time: 'Agora'
    };

    try {
      await publishBroadcastToFirebase(newBroadcast);
      setBroadcastSuccess(true);
      setAnnouncementText('');
    } catch (err) {
      console.error(err);
    }
    setIsBroadcasting(false);
    setTimeout(() => setBroadcastSuccess(false), 4400);
  };

  const handleHomologate = async (studentId: string, certId: string, title: string) => {
    await updateCertificateStatusInFirebase(studentId, certId, 'Homologado');
    const logs = {
      id: `act_homolog_${Date.now()}`,
      type: 'check' as const,
      content: `Atestado "${title}" homologado pela Profª Sarah.`,
      time: 'Agora'
    };
    await publishBroadcastToFirebase(logs);
  };

  const handleSaveGrades = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedDiscipline) return;

    setIsSavingGrades(true);
    try {
      const gPayload = {
        n1: parseFloat(inputN1) || 0,
        n2: parseFloat(inputN2) || 0,
        faltas: parseInt(inputFaltas) || 0
      };
      await updateStudentGradesInFirebase(selectedStudentId, selectedDiscipline, gPayload);
      
      const sName = students.find(s => s.id === selectedStudentId)?.name || 'Estudante';
      const scoreNotice = {
        id: `act_grade_${Date.now()}`,
        type: 'check' as const,
        content: `Notas de ${selectedDiscipline} atualizadas para ${sName}. Média: ${((gPayload.n1 + gPayload.n2) / 2).toFixed(1)}`,
        time: 'Agora'
      };
      await publishBroadcastToFirebase(scoreNotice);
      setShowGradesModal(false);
    } catch (err) {
      console.error('Erro ao digitar notas:', err);
    }
    setIsSavingGrades(false);
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newClass: ClassInfo = {
      id: Date.now().toString(),
      code: 'Q8',
      name: newClassGradElement,
      room: 'Laboratório 2',
      studentsCount: 22
    };

    setClasses([...classes, newClass]);
    setShowClassModal(false);
    setNewClassName('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      
      {/* Top Welcome Title Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-outline-variant dark:border-outline shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-[#031636] dark:text-[#b6c6f0] font-headline-md tracking-tight">Bem-vinda, Professora Sarah!</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Aqui está a visão geral acadêmica de suas turmas para hoje.</p>
        </div>
        <button
          onClick={() => {
            const el = document.getElementById('announcement-form');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="flex items-center gap-2 bg-[#031636] active:scale-95 text-white dark:bg-[#1a2b4c] px-4 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-all border border-transparent shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">campaign</span>
          Enviar Comunicado Geral
        </button>
      </div>

      {/* Overview Bento row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Total Assigned Students */}
        <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 flex flex-col justify-between shadow-sm group hover:border-[#fcd400] transition-colors">
          <div className="flex justify-between items-start mb-4">
            <span className="bg-[#031636]/10 text-[#031636] dark:bg-slate-800 dark:text-[#b6c6f0] p-2.5 rounded-xl">
              <span className="material-symbols-outlined">groups</span>
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">Geral</span>
          </div>
          <div>
            <h3 className="text-4xl font-extrabold text-[#031636] dark:text-[#b6c6f0] leading-none mb-1">142</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Estudantes Atendidos</p>
          </div>
        </div>

        {/* Action Needed */}
        <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-[#fcd400] transition-colors">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-[#fcd400]/10 rounded-full blur-xl"></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <span className="bg-[#fcd400]/20 text-[#031636] p-2.5 rounded-xl">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>assignment_late</span>
            </span>
            <span className="text-[10px] text-[#031636] font-bold uppercase tracking-wider bg-[#fcd400]/20 px-2 py-0.5 rounded">Pendência</span>
          </div>
          <div className="relative z-10">
            <h3 className="text-4xl font-extrabold text-[#031636] dark:text-[#b6c6f0] leading-none mb-1">18</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Notas Pendentes de Fechamento</p>
          </div>
        </div>

        {/* This Week */}
        <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 flex flex-col justify-between shadow-sm group hover:border-[#fcd400] transition-colors">
          <div className="flex justify-between items-start mb-4">
            <span className="bg-[#e5eeff] text-indigo-600 dark:bg-slate-800 dark:text-[#b6c6f0] p-2.5 rounded-xl">
              <span className="material-symbols-outlined">forum</span>
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">Esta Semana</span>
          </div>
          <div>
            <h3 className="text-4xl font-extrabold text-[#031636] dark:text-[#b6c6f0] leading-none mb-1">5</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Comunicados Enviados</p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Left Workspace (Classes Assigned) */}
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-[#031636] dark:text-[#b6c6f0]">Minhas Turmas Atribuídas</h3>
              <p className="text-xs font-semibold text-slate-400">Ano Letivo Flutuante</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {classes.map((cls, index) => (
                <div
                  key={cls.id}
                  className="p-4 border border-outline-variant dark:border-outline rounded-xl flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/10 cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl text-lg font-bold flex items-center justify-center shadow-xs ${
                      index === 0
                        ? 'bg-[#031636] text-white'
                        : index === 1
                        ? 'bg-[#fcd400] text-[#031636]'
                        : 'bg-indigo-600 text-white'
                    }`}>
                      {cls.code}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-[#031636] dark:group-hover:text-white transition-colors">
                        {cls.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">{cls.room} • {cls.studentsCount} Alunos</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-slate-300 group-hover:text-slate-600 transition-colors">more_vert</span>
                </div>
              ))}

              {/* Add Class Placeholder */}
              <div
                onClick={() => setShowClassModal(true)}
                className="p-4 border border-dashed border-outline-variant dark:border-outline rounded-xl flex items-center justify-center bg-slate-50/50 dark:bg-slate-800/10 text-slate-500 hover:border-[#fcd400] hover:text-[#031636] dark:hover:text-white cursor-pointer transition-all hover:scale-[1.01] group"
              >
                <div className="flex items-center gap-2 font-bold text-xs">
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  <span>Sollicitar Atribuição de Nova Disciplina</span>
                </div>
              </div>
            </div>
          </div>

          {/* Teacher Action Board: Send general notification */}
          <div id="announcement-form" className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-lg text-[#031636] dark:text-[#b6c6f0] mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#031636] dark:text-[#fcd400]">campaign</span>
              Painel de Transmissão de Avisos
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Escreva o informe abaixo. O comunicado será entregue instantaneamente nos painéis de todos os responsáveis dos alunos.
            </p>

            <form onSubmit={handleBroadcast} className="space-y-4">
              <textarea
                value={announcementText}
                onChange={e => setAnnouncementText(e.target.value)}
                placeholder="Exemplo: Amanhã teremos nossa feira de ciências. Pedimos que todos os alunos tragam seus projetos até as 08:00..."
                className="w-full bg-slate-50 dark:bg-slate-800/80 border border-outline-variant dark:border-slate-750 rounded-xl p-4 text-xs outline-none focus:ring-2 focus:ring-[#fcd400]"
                rows={3}
              />
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Caracteres recomendados: até 250</span>
                <button
                  type="submit"
                  disabled={isBroadcasting}
                  className="px-5 py-2.5 bg-[#031636] active:scale-95 text-white rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {isBroadcasting ? (
                    <span>Disparando aviso...</span>
                  ) : (
                    <>
                      <span>Transmitir Comunicado</span>
                      <span className="material-symbols-outlined text-sm">send</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <AnimatePresence>
              {broadcastSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 p-3 rounded-xl bg-emerald-500/10 text-emerald-600 font-bold text-xs text-center border border-emerald-500/20"
                >
                  Aviso transmitido com sucesso à coordenação e integrado nos canais!
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Sidebar Activity & Quick Actions (Span 4) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick actions panel */}
          <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 shadow-sm">
            <h4 className="font-bold text-xs text-slate-400 uppercase tracking-widest mb-4">Ações Rápidas</h4>
            <div className="space-y-2">
              <button 
                onClick={() => setShowGradesModal(true)}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800/60 border border-outline-variant dark:border-outline rounded-xl text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-[#fcd400] hover:bg-slate-100/50 transition-colors flex items-center gap-3 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[#031636] dark:text-slate-400">edit_document</span>
                Digitar Notas de Provas
              </button>
              <button className="w-full p-3 bg-slate-50 dark:bg-slate-800/60 border border-outline-variant dark:border-outline rounded-xl text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-[#fcd400] hover:bg-slate-100/50 transition-colors flex items-center gap-3 cursor-not-allowed opacity-60">
                <span className="material-symbols-outlined text-[#031636] dark:text-slate-400">fact_check</span>
                Chamada / Registro de Presença (Em Breve)
              </button>
              <button className="w-full p-3 bg-slate-50 dark:bg-slate-800/60 border border-outline-variant dark:border-outline rounded-xl text-left text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-[#fcd400] hover:bg-slate-100/50 transition-colors flex items-center gap-3 cursor-not-allowed opacity-60">
                <span className="material-symbols-outlined text-[#031636] dark:text-slate-400">contact_mail</span>
                Agenda Reunião de Pais (Em Breve)
              </button>
            </div>
          </div>

          {/* Real-time Medical Certificates Homologation Panel */}
          <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 shadow-sm">
            <h4 className="font-bold text-xs text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500">medical_services</span>
              Homologação de Atestados ({allCertificates.filter(c => c.status === 'Processando').length})
            </h4>
            <div className="space-y-3">
              {allCertificates.length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-4">Nenhum atestado entregue até o momento.</p>
              ) : (
                allCertificates.map(c => (
                  <div key={c.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-[#031636] dark:text-indigo-300">{c.studentName}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{c.title} • {c.date}</p>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        c.status === 'Homologado' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500 animate-pulse'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    {c.status === 'Processando' && (
                      <button
                        onClick={() => handleHomologate(c.studentId, c.id, c.title)}
                        className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] rounded-lg active:scale-95 transition-all text-center flex items-center justify-center cursor-pointer"
                      >
                        Homologar Documento
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Real-time Activity Feed / Announcements */}
          <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 shadow-sm">
            <h4 className="font-bold text-xs text-slate-400 uppercase tracking-widest mb-4">Monitor de Atividades</h4>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-2">Sem novas atividades reportadas.</p>
              ) : (
                activities.slice(0, 5).map(act => (
                  <div key={act.id} className="flex gap-3 items-start border-b border-slate-50 dark:border-slate-800 pb-3 last:border-b-0 last:pb-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      act.type === 'warning'
                        ? 'bg-amber-100 text-amber-700'
                        : act.type === 'parent'
                        ? 'bg-slate-150 text-slate-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      <span className="material-symbols-outlined text-sm">
                        {act.type === 'warning' ? 'warning' : act.type === 'parent' ? 'parent' : 'check_circle'}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                        {act.content}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{act.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Dynamic Request Class Modal */}
      {showClassModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
          >
            <h4 className="text-lg font-bold text-[#031636] dark:text-[#b6c6f0] mb-2">Solicitar Nova Turma</h4>
            <p className="text-xs text-slate-500 mb-4">Escolha a série e a disciplina regular na listagem homologada da coordenação.</p>
            <form onSubmit={handleAddClass} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Disciplina / Série</label>
                <select
                  value={newClassGradElement}
                  onChange={e => setNewClassGradElement(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs outline-none"
                >
                  <option>8º Ano - Química</option>
                  <option>9º Ano - Geografia</option>
                  <option>7º Ano - Ciências</option>
                  <option>9º Ano - Álgebra</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Confirmação de Justificativa</label>
                <input
                  type="text"
                  placeholder="Justifique o pedido (Ex: Substituição de Licença)"
                  required
                  value={newClassName}
                  onChange={e => setNewClassName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-outline-variant dark:border-outline rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-[#fcd400]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setShowClassModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-755 text-slate-500 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#fcd400] text-[#031636] rounded-xl hover:opacity-90 active:scale-95 transition-transform"
                >
                  Confirmar Pedido
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Real-time Grades Entry Dialogue Modal */}
      {showGradesModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
          >
            <h4 className="text-lg font-bold text-[#031636] dark:text-[#b6c6f0] mb-2">Digitar Notas Escolares</h4>
            <p className="text-xs text-slate-500 mb-4">Insira ou atualize o rendimento escolar de forma persistente no Firestore.</p>
            
            <form onSubmit={handleSaveGrades} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Selecione o Aluno</label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs outline-none"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Disciplina</label>
                <select
                  value={selectedDiscipline}
                  onChange={e => setSelectedDiscipline(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs outline-none"
                >
                  <option value="Matemática">Matemática</option>
                  <option value="Português">Português</option>
                  <option value="Ciências">Ciências</option>
                  <option value="História">História</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Nota 1</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={inputN1}
                    onChange={e => setInputN1(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-outline-variant dark:border-outline rounded-xl p-3 text-xs outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Nota 2</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    required
                    value={inputN2}
                    onChange={e => setInputN2(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-outline-variant dark:border-outline rounded-xl p-3 text-xs outline-none text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Faltas</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={inputFaltas}
                    onChange={e => setInputFaltas(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-outline-variant dark:border-outline rounded-xl p-3 text-xs outline-none text-center"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setShowGradesModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-755 text-slate-500 rounded-xl"
                  disabled={isSavingGrades}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#fcd400] text-[#031636] rounded-xl hover:opacity-90 active:scale-95 transition-transform flex items-center gap-1.5"
                  disabled={isSavingGrades}
                >
                  {isSavingGrades ? 'Gravando...' : 'Gravar Notas'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </motion.div>
  );
}
