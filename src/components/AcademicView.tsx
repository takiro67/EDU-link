import React, { useState, useEffect } from 'react';
import { Student, GradeItem, MedicalCertificate } from '../types';
import { subscribeToGrades, subscribeToCertificates, uploadCertificateToFirebase } from '../firebase';
import { motion } from 'motion/react';

interface AcademicViewProps {
  activeStudent: Student;
}

export default function AcademicView({ activeStudent }: AcademicViewProps) {
  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [certs, setCerts] = useState<MedicalCertificate[]>([]);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  // Subscribe to real-time grades from Firestore
  useEffect(() => {
    const unsub = subscribeToGrades(activeStudent.id, (loadedGrades) => {
      setGrades(loadedGrades);
    });
    return () => unsub();
  }, [activeStudent.id]);

  // Subscribe to real-time certificates from Firestore
  useEffect(() => {
    const unsub = subscribeToCertificates(activeStudent.id, (loadedCerts) => {
      setCerts(loadedCerts);
    });
    return () => unsub();
  }, [activeStudent.id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadStatus('Carregando...');
      const newCert: MedicalCertificate = {
        id: `cert_${Date.now()}`,
        title: file.name.substring(0, 24) || 'Atestado Médico Enviado',
        date: new Date().toLocaleDateString('pt-BR'),
        status: 'Processando'
      };

      try {
        await uploadCertificateToFirebase(activeStudent.id, newCert);
        setUploadStatus('Arquivo enviado para a coordenação!');
      } catch (err) {
        setUploadStatus('Erro ao enviar o arquivo.');
      }
      setTimeout(() => setUploadStatus(null), 3000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="mb-2">
        <h2 className="text-2xl font-bold text-[#031636] dark:text-[#b6c6f0] font-headline-md tracking-tight">Vida Acadêmica</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Gerencie boletins, frequências e envie justificativas médicas de {activeStudent.name}.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Column (Boletim Escolar) */}
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl overflow-hidden shadow-sm border-t-4 border-t-[#031636]">
            
            <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 dark:bg-slate-800/20 border-b border-outline-variant dark:border-outline gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-indigo-600">assessment</span>
                <h3 className="font-bold text-lg text-[#031636] dark:text-[#b6c6f0]">Boletim Escolar (Regular)</h3>
              </div>
              <button className="flex items-center gap-2 bg-[#031636] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 active:scale-95 transition-all">
                <span className="material-symbols-outlined text-sm">download</span>
                Baixar PDF Oficial
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                    <th className="px-6 py-4">Disciplina</th>
                    <th className="px-4 py-4 text-center">Nota 1</th>
                    <th className="px-4 py-4 text-center">Nota 2</th>
                    <th className="px-4 py-4 text-center">Média do Bimestre</th>
                    <th className="px-4 py-4 text-center">Faltas</th>
                    <th className="px-6 py-4 text-right">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {grades.map((grade, index) => (
                    <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4.5 font-semibold text-slate-800 dark:text-slate-200">{grade.discipline}</td>
                      <td className="px-4 py-4.5 text-center text-slate-600 dark:text-slate-300 font-medium">{grade.n1.toFixed(1)}</td>
                      <td className="px-4 py-4.5 text-center text-slate-600 dark:text-slate-300 font-medium">{grade.n2.toFixed(1)}</td>
                      <td className="px-4 py-4.5 text-center font-bold text-[#031636] dark:text-[#b6c6f0] text-base">{grade.media.toFixed(1)}</td>
                      <td className="px-4 py-4.5 text-center text-[#031636] dark:text-slate-300 font-medium">{grade.faltas}</td>
                      <td className="px-6 py-4.5 text-right">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold shadow-xs ${
                          grade.status === 'APROVADO'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-red-500/10 text-red-600 dark:text-red-400'
                        }`}>
                          {grade.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Histórico Summary Subcard */}
          <div className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-5 shadow-sm">
            <h4 className="font-bold text-[#031636] dark:text-[#b6c6f0] mb-3 flex items-center gap-2 text-md">
              <span className="material-symbols-outlined text-indigo-500">history_edu</span>
              Histórico Integral Consolidade
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Média Geral Cursada</p>
                <p className="text-2xl font-black text-[#031636] dark:text-emerald-400">8.4</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Total Créditos Horas</p>
                <p className="text-2xl font-black text-[#031636] dark:text-indigo-400">1,200 horas/aula</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Frequência Letiva</p>
                <p className="text-2xl font-black text-[#031636] dark:text-amber-500">96.8%</p>
              </div>
            </div>
          </div>
        </section>

        {/* Sidebar Column (Upload Medical Certificates & ID) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Medical Certificates Panel */}
          <section className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-outline-variant dark:border-outline bg-slate-50 dark:bg-slate-800/20 flex justify-between items-center">
              <h4 className="font-bold text-sm text-[#031636] dark:text-[#b6c6f0] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#031636] dark:text-slate-400">medical_services</span>
                Atestados Médicos
              </h4>
              <label className="cursor-pointer bg-[#fcd400] text-[#031636] hover:bg-[#fcd400]/90 active:scale-95 transition-transform rounded-full w-8 h-8 flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-[20px]">add</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>

            <div className="p-5 space-y-3">
              {uploadStatus && (
                <div className="p-3 mb-2 text-center text-xs font-bold rounded-xl bg-[#fcd400]/10 text-[#031636] dark:text-white border border-[#fcd400]/20 animate-pulse">
                  {uploadStatus}
                </div>
              )}

              {certs.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">Nenhum certificado anexado.</p>
              ) : (
                certs.map(cert => (
                  <div key={cert.id} className="flex gap-3 p-3 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-800/10 hover:border-[#fcd400]/40 transition-colors">
                    <span className="material-symbols-outlined text-red-500 mt-0.5">description</span>
                    <div className="flex-grow min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{cert.title}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Entregue em {cert.date}</p>
                      <span className={`inline-block text-[9px] font-bold mt-1 px-1.5 py-0.5 rounded ${
                        cert.status === 'Homologado' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'
                      }`}>
                        {cert.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Academic Badge Card */}
          <section className="bg-[#031636] text-white p-6 rounded-2xl relative overflow-hidden shadow-md">
            {/* Background design accents */}
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <span className="material-symbols-outlined text-[140px]">school</span>
            </div>
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#fcd400]"></div>

            <div className="relative z-10">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#fcd400]">Identidade Estudantil</span>
              <h3 className="text-xl font-bold tracking-tight text-white mt-1">{activeStudent.name}</h3>

              <div className="mt-5 space-y-2 border-t border-white/5 pt-4 text-xs font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-300">RA / Matrícula:</span>
                  <span className="font-bold tracking-wider">{activeStudent.matricula}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Ano Letivo:</span>
                  <span className="font-bold">{activeStudent.room}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Nível Escolar:</span>
                  <span className="font-bold">Ensino Fundamental II</span>
                </div>
              </div>

              {/* Mock QR Code generator */}
              <div className="mt-6 flex flex-col items-center">
                <div className="p-3 bg-white rounded-xl shadow-md border border-slate-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-slate-800 text-[64px] select-none">qr_code_2</span>
                </div>
                <p className="text-[9px] text-[#fcd400] mt-2 font-bold tracking-widest">SC-N-{activeStudent.schoolId}</p>
              </div>
            </div>
          </section>

        </div>
      </div>
    </motion.div>
  );
}
