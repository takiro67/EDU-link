import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { loginWithGoogle } from '../firebase';

interface LoginViewProps {
  onLoginSuccess: (role: 'parent' | 'teacher', userName: string) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'parent' | 'teacher' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // List of allowed teacher logins (including user's actual email for easy testing)
  const allowedTeachers = ['professor@escola.com', 'sarah@escola.com', 'butfaculdade@gmail.com', 'admin@escola.com'];

  const startLoginFlow = (role?: 'parent' | 'teacher') => {
    if (role === 'parent') {
      setSelectedRole('parent');
      setIsLoggingIn(true);
      setTimeout(() => {
        setIsLoggingIn(false);
        onLoginSuccess('parent', 'Sofia Martins (Responsável)');
      }, 1000);
    } else if (role === 'teacher') {
      setSelectedRole('teacher');
      setAuthError(null);
    } else {
      setShowRoleSelector(true);
    }
  };

  const handleCredentialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (selectedRole === 'teacher') {
      const isAllowed = allowedTeachers.includes(email.toLowerCase().trim()) && password === '123';
      if (isAllowed) {
        setIsLoggingIn(true);
        setTimeout(() => {
          setIsLoggingIn(false);
          const teacherName = email.toLowerCase().includes('sarah') ? 'Professora Sarah' : 'Professora Marta';
          onLoginSuccess('teacher', teacherName);
        }, 1200);
      } else {
        setAuthError('E-mail docente não cadastrado ou senha de acesso incorreta! Tente com sarah@escola.com / senha "123" ou butfaculdade@gmail.com / "123".');
      }
    } else {
      // Just in case parent
      setIsLoggingIn(true);
      setTimeout(() => {
        setIsLoggingIn(false);
        onLoginSuccess('parent', 'Sofia Martins (Responsável)');
      }, 1000);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const user = await loginWithGoogle();
      setIsLoggingIn(false);
      
      const userEmail = (user.email || '').toLowerCase().trim();
      const isTeacherEmail = allowedTeachers.includes(userEmail);
      
      if (isTeacherEmail && selectedRole === 'teacher') {
        onLoginSuccess('teacher', user.displayName || 'Prof. Sarah');
      } else if (selectedRole === 'teacher') {
        setAuthError(`A sua conta Google (${userEmail}) não está registrada como administrador docente. Acesso recusado ao modo professor.`);
      } else {
        onLoginSuccess('parent', user.displayName || 'Responsável Google');
      }
    } catch (error: any) {
      console.warn('Google login failed or blocked in iframe. Using preview fallback login.', error);
      // Fallback based on selected role
      setTimeout(() => {
        setIsLoggingIn(false);
        if (selectedRole === 'teacher') {
          // If they wanted teacher but failed Google: check credentials if entered, or default to parent
          setAuthError('Falha ao autenticar com Google. Use o formulário de login docente abaixo.');
        } else {
          onLoginSuccess('parent', 'Mãe de Sofia (Google Preview)');
        }
      }, 1205);
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col font-headline-md relative overflow-hidden bg-slate-50 dark:bg-slate-950">
      
      {/* Absolute Header with Toggle */}
      <header className="fixed top-0 w-full z-40 bg-transparent flex justify-between items-center px-6 md:px-12 h-20">
        <div className="flex items-center gap-2">
          <svg width="100" height="30" viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg" className="h-8 w-auto">
            <text x="10" y="42" fontFamily="'Hanken Grotesk', sans-serif" fontWeight="800" fontSize="32" fill="#031636" className="dark:fill-white">
              EDU<tspan fill="#705d00" className="dark:fill-[#fcd400]">link</tspan>
            </text>
            <path d="M160 18 L172 27 L160 36" stroke="#705d00" strokeWidth="4" fill="none" className="dark:stroke-[#fcd400]" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <button
          className="p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-850 dark:text-slate-200"
          onClick={() => document.documentElement.classList.toggle('dark')}
          title="Alternar Tema"
        >
          <span className="material-symbols-outlined text-[20px]">contrast</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-grow flex flex-col md:flex-row relative min-h-screen">
        
        {/* Left Hand: App introduction and interactive entry */}
        <section className="w-full md:w-1/2 flex flex-col justify-center px-6 md:px-24 py-32 z-15">
          <div className="max-w-md w-full">
            <div className="mb-10">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#705d00] dark:text-[#fcd400]">Plataforma Escolar Unificada</span>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-[#031636] dark:text-white mt-1.5 mb-5 leading-tight tracking-tight">
                Bem-vindo ao futuro da educação.
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-400 font-medium">
                Conectando pais, alunos, professores e coordenação em uma plataforma rápida, fluida e totalmente segura.
              </p>
            </div>

            <AnimatePresence mode="wait">
              {!showRoleSelector ? (
                <div className="flex flex-col gap-4">
                  <button
                    onClick={() => startLoginFlow()}
                    className="w-full bg-[#fcd400] hover:bg-[#ebd300] text-[#031636] font-bold text-base py-4 px-6 rounded-xl shadow-lg border-2 border-transparent transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    <span>Entrar no Portal</span>
                    <span className="material-symbols-outlined font-bold text-[20px]">login</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRole('parent');
                      setShowRoleSelector(true);
                    }}
                    className="w-full border-2 border-[#031636] dark:border-white text-[#031636] dark:text-white font-bold text-base py-3.5 px-6 rounded-xl hover:bg-[#031636]/5 dark:hover:bg-white/5 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    <span>Cadastrar-se</span>
                    <span className="material-symbols-outlined text-[20px]">person_add</span>
                  </button>
                </div>
              ) : (
                selectedRole === 'teacher' ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline p-5 rounded-2xl shadow-xl space-y-4 text-[#031636]"
                  >
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="material-symbols-outlined text-amber-500 font-bold">school</span>
                      <h4 className="text-sm font-bold text-[#031636] dark:text-slate-200">Acesso Docente Restrito</h4>
                    </div>

                    {authError && (
                      <div className="p-3 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold text-[11px] rounded-xl border border-red-200 dark:border-red-900 leading-relaxed">
                        {authError}
                      </div>
                    )}

                    <form onSubmit={handleCredentialSubmit} className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">E-mail Docente</label>
                        <input
                          type="email"
                          required
                          placeholder="sarah@escola.com ou professor@escola.com"
                          value={email}
                          onChange={e => {
                            setEmail(e.target.value);
                            setAuthError(null);
                          }}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 p-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#fcd400]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Senha de Acesso Docente</label>
                        <input
                          type="password"
                          required
                          placeholder="Sua senha (senha padrão: 123)"
                          value={password}
                          onChange={e => {
                            setPassword(e.target.value);
                            setAuthError(null);
                          }}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 p-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#fcd400]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-[#fcd400] hover:bg-[#ebd300] text-[#031636] font-bold text-xs py-3 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                      >
                        Verificar Credenciais Docente
                      </button>
                    </form>

                    <div className="flex justify-between text-[11px] pt-1 font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRole(null);
                          setAuthError(null);
                        }}
                        className="text-slate-400 hover:text-slate-605 dark:hover:text-slate-200 underline cursor-pointer"
                      >
                        Voltar Perfis
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowRoleSelector(false);
                          setSelectedRole(null);
                          setAuthError(null);
                        }}
                        className="text-slate-400 hover:text-slate-605 dark:hover:text-slate-200 underline cursor-pointer"
                      >
                        Voltar ao Início
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline p-5 rounded-2xl shadow-xl space-y-4"
                  >
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Escolha o seu perfil de acesso rápido:</h4>
                    
                    {authError && (
                      <div className="p-3 bg-red-50 dark:bg-red-950/40 text-red-650 dark:text-red-400 font-semibold text-[11px] rounded-xl border border-red-200 dark:border-red-900">
                        {authError}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => startLoginFlow('parent')}
                        className="p-4 border-2 border-slate-100 dark:border-slate-800 rounded-xl hover:border-[#fcd400] dark:hover:border-[#fcd400] bg-slate-50 dark:bg-slate-850 hover:bg-slate-50 transition-colors flex flex-col items-center text-center cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-indigo-500 text-[28px] mb-2">supervisor_account</span>
                        <span className="text-xs font-bold text-[#031636] dark:text-white">Portal do Responsável</span>
                      </button>
                      <button
                        onClick={() => startLoginFlow('teacher')}
                        className="p-4 border-2 border-slate-100 dark:border-slate-800 rounded-xl hover:border-[#fcd400] dark:hover:border-[#fcd400] bg-slate-50 dark:bg-slate-850 hover:bg-slate-50 transition-colors flex flex-col items-center text-center cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-amber-500 text-[28px] mb-2">school</span>
                        <span className="text-xs font-bold text-[#031636] dark:text-white">Portal do Professor</span>
                      </button>
                    </div>
                    <button
                      onClick={() => setShowRoleSelector(false)}
                      className="w-full text-center text-xs text-slate-400 hover:text-slate-600 dark:hover:text-white underline font-semibold pt-1 cursor-pointer"
                    >
                      Voltar para o início
                    </button>
                  </motion.div>
                )
              )}
            </AnimatePresence>

            {/* Google Authentication Box */}
            <div className="mt-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex-grow h-px bg-slate-200 dark:bg-slate-800"></div>
                <span className="text-xs font-semibold text-slate-400">Ou use autenticação com</span>
                <div className="flex-grow h-px bg-slate-200 dark:bg-slate-800"></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-800/55 transition-colors font-semibold text-xs text-[#031636] dark:text-slate-350 cursor-pointer"
                >
                  <img
                    alt="Google Sign in"
                    className="w-[18px] h-[18px]"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDSVfB9ETdSXJ0dCoU9Fm02PCB8iNDODz7OcQxfGb7X4QkSzIx5jl6VrLNzgYFUw0suh2eQSJ_FMxBlbgyraUjrwZUJfWDy1Oh0mycPAa0RH6hmww3gMa8uiTRbRISlA9csHFnDOHYgUgiHLazsGq-zUC7pqyXQ2A7hqvp6KFQTppzJkCMWcZBz-dwuL7ZCG2jgVdM_KdM9vaHiyoaX2OcwWOl5PH1-yCCqZMmWqU4wgCS_PzsUHeEWrd73UJhEsvJRyEr2dspy5TQ"
                  />
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => startLoginFlow('teacher')}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-800/55 transition-colors font-semibold text-xs text-[#031636] dark:text-slate-350 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-slate-500 text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
                  <span>Outra Conta</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right diagonal split layout containing mock testimonial Ana Silva */}
        <section className="hidden md:flex absolute top-0 right-0 w-1/2 h-full pointer-events-none">
          <div className="w-full h-full bg-[#031636] relative overflow-hidden flex flex-col justify-center px-12 lg:px-24">
            
            {/* Background vector effects */}
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }}></div>
            
            {/* Teacher testemonial card */}
            <div className="max-w-md bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-2xl relative z-10 pointer-events-auto transform rotate-1">
              <div className="flex gap-4 items-center">
                <div className="w-13 h-13 rounded-full border-2 border-[#fcd400] overflow-hidden flex-shrink-0">
                  <img
                    alt="Prof. Ana Silva"
                    className="object-cover w-full h-full"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAt6TmlyrxcyiroLAMINscDosmT05c4rmGJZ-QywIfGt0Mn4deSjZ60yBiFqc2X_OZTojMDnthTcc3HdrVLWsOvONb47EK4fl8_2CEmJd7Ic4X7xhYNiCUAON1mSOyfRBnfA6iGB0SUW_XjbJw03MI6GcUgs6UDVETHKG9O-pS1gDi2DJKaoFY3jWsyYFbQxSfr2HmHSTBLaG8ZRYrmP0YHGCSTwkLl1jmZ5_DA_LvT9_gA_Txut5u9AmY2Q_-5nyJWmrsWZlUtV8c"
                  />
                </div>
                <div>
                  <h4 className="text-md font-bold text-white leading-tight">"Muito mais proximidade."</h4>
                  <p className="text-xs text-[#fcd400] mt-0.5">Ana Silva, Professora de Matemática</p>
                </div>
              </div>
            </div>

            <img
              alt="School Campus Background"
              className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30 pointer-events-none"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAdu-EGm3JmjY4DGxEameI8kN3K6JTnFBEvITHnaxE-iVl_INQcWVKgSO2FT-Xzm9i2RsF68dpZRGUVS2AmY7uY0QdCSgWf3lezARQ_-1DffL7tA2vwSYCZLT23LqaHKhOqzikwTYNQvCgmY6ZPia6V7sKfkM3y_MQDOjNsPl5BQ_pWYgdcwQpApRjHvZTy8kzu9Zym0ayFLmxEIwyumOa6yJg8eWMNJWysV20GfpBMwJxs1vIJzVSnLVMQDefCjMjPuMcWP6LmVZ8"
            />
          </div>
        </section>

      </main>

      {/* Accessibility Footer */}
      <footer className="w-full bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 hover:text-[#031636] dark:hover:text-white transition-colors">
              <span className="material-symbols-outlined text-lg">accessibility_new</span>
              <span className="font-bold">Funções de acessibilidade</span>
            </button>
          </div>
          <div>
            <span>© 2026 EDULink • Conectando Educação</span>
          </div>
        </div>
      </footer>

      {/* Full screen simulated modal logging in */}
      {isLoggingIn && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex flex-col items-center justify-center z-50 text-white">
          <div className="w-12 h-12 rounded-full border-4 border-t-[#fcd400] border-slate-400 animate-spin mb-4"></div>
          <p className="text-sm font-bold tracking-widest uppercase">Estabelecendo conexão segura Google...</p>
        </div>
      )}

    </div>
  );
}
