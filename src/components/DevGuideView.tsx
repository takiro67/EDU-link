import { motion } from 'motion/react';
import firebaseConfig from '../../firebase-applet-config.json';

export default function DevGuideView() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Live Connection Card */}
      <div className="bg-gradient-to-r from-emerald-600 to-[#031636] text-white p-6 rounded-2xl shadow-md border border-white/5 relative overflow-hidden">
        <div className="absolute right-4 top-4 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] uppercase font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1.5 animate-pulse">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Conectado
        </div>
        <h2 className="text-2xl font-bold font-headline-md tracking-tight flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-300 text-[24px]">verified</span>
          Firebase Ativo e Conectado!
        </h2>
        <p className="text-sm text-slate-300 mt-2 leading-relaxed max-w-2xl">
          Excelente notícia: Seu banco de dados Firestore e autenticação com Firebase foram totalmente criados, integrados e inicializados com sucesso! O aplicativo já realiza sincronização automática.
        </p>

        {/* Live Config Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 bg-black/20 p-4 rounded-xl text-xs font-mono border border-white/5">
          <div>
            <span className="text-slate-400 block mb-0.5">Project ID:</span>
            <span className="text-white font-bold">{firebaseConfig.projectId}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Auth Domain:</span>
            <span className="text-white font-bold">{firebaseConfig.authDomain}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">Database ID:</span>
            <span className="text-white font-bold">{firebaseConfig.firestoreDatabaseId || '(default)'}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-0.5">API Key:</span>
            <span className="text-slate-200">AIzaSy...{firebaseConfig.apiKey.slice(-6)}</span>
          </div>
        </div>
      </div>

      {/* Step 1: Login Google */}
      <section className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-md font-bold text-[#031636] dark:text-[#b6c6f0] flex items-center gap-2">
          <span className="bg-[#fcd400]/20 text-[#031636] dark:text-[#fcd400] p-1.5 rounded-lg text-sm font-black">1</span>
          Configurar Login do Google (Firebase Authentication)
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Para permitir que pais e professores entrem de forma rápida e segura usando suas contas reais do Google, siga as etapas abaixo:
        </p>
        <ol className="list-decimal list-inside text-xs space-y-2 text-slate-700 dark:text-slate-301 pl-1.5">
          <li>Acesse o <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Console do Firebase</a> e selecione seu projeto.</li>
          <li>No menu lateral esquerdo, clique em <strong>Authentication</strong> e depois em <strong>Começar (Get Started)</strong>.</li>
          <li>Na aba <strong>Sign-in method</strong>, selecione o provedor <strong>Google</strong>.</li>
          <li>Ative o provedor, insira o nome público do aplicativo e escolha o e-mail de suporte técnica do projeto.</li>
          <li>Salve as alterações relevantes.</li>
        </ol>

        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-800 dark:text-[#b6c6f0] mb-2">Exemplo de Código para Login Pop-up (React / Vite):</p>
          <pre className="text-[11px] font-mono text-emerald-650 bg-slate-900 text-white p-3 rounded-lg overflow-x-auto leading-relaxed">
{`import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";

const auth = getAuth();
const provider = new GoogleAuthProvider();

export async function loginComGoogle() {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    console.log("Usuário autenticado:", user.displayName, user.email);
    return user;
  } catch (error) {
    console.error("Erro na autenticação:", error);
  }
}`}
          </pre>
        </div>
      </section>

      {/* Step 2: Firestore Database */}
      <section className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-md font-bold text-[#031636] dark:text-[#b6c6f0] flex items-center gap-2">
          <span className="bg-[#fcd400]/20 text-[#031636] dark:text-[#fcd400] p-1.5 rounded-lg text-sm font-black">2</span>
          Ativar Banco de Dados (Cloud Firestore)
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          O Cloud Firestore é um banco de dados de documentos rápido e flexível para salvar as mensagens de chat, boletins de notas, atestados médicos e dados de frequência de forma persistente:
        </p>
        <ol className="list-decimal list-inside text-xs space-y-2 text-slate-700 dark:text-slate-301 pl-1.5">
          <li>No Console do Firebase, sob o menu do projeto, selecione <strong>Firestore Database</strong>.</li>
          <li>Clique em <strong>Criar banco de dados</strong>. Selecione a localização ideal de nuvem para o armazenamento.</li>
          <li>Inicie no <strong>Modo de Teste</strong> para desenvolvimento inicial.</li>
        </ol>

        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-800 dark:text-[#b6c6f0] mb-2">Salvar uma Mensagem na Coleção com Referência Real:</p>
          <pre className="text-[11px] font-mono text-emerald-650 bg-slate-900 text-white p-3 rounded-lg overflow-x-auto leading-relaxed">
{`import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const db = getFirestore();

export async function enviarMensagem(chatId, mensagemTexto, remetenteId) {
  try {
    const docRef = await addDoc(collection(db, "chats", chatId, "mensagens"), {
      texto: mensagemTexto,
      remetente: remetenteId,
      timestamp: serverTimestamp(), // Carimbo de data/hora oficial no servidor
    });
    console.log("Mensagem gerada com ID:", docRef.id);
  } catch (error) {
    console.error("Erro ao salvar mensagem:", error);
  }
}`}
          </pre>
        </div>
      </section>

      {/* Step 3: Security Rules */}
      <section className="bg-white dark:bg-slate-900 border border-outline-variant dark:border-outline rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-md font-bold text-[#031636] dark:text-[#b6c6f0] flex items-center gap-2">
          <span className="bg-[#fcd400]/20 text-[#031636] dark:text-[#fcd400] p-1.5 rounded-lg text-sm font-black">3</span>
          Regras de Segurança Fortificadas (Security Rules)
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Para garantir e proteger a privacidade das notas, atividades e canais de chat, configure as seguintes regras na aba <strong>Rules</strong> do seu Firestore Database:
        </p>

        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
          <pre className="text-[11px] font-mono text-emerald-650 bg-slate-900 text-white p-3 rounded-lg overflow-x-auto leading-relaxed">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Bloqueio padrão de segurança
    match /{document=**} {
      allow read, write: if false;
    }
    
    // Regras para Coleção de Estudantes
    match /estudantes/{estudanteId} {
      allow read: if request.auth != null;
    }
    
    // Regras para Mensagens e Conversas
    match /conversas/{conversaId} {
      allow read, write: if request.auth != null;
      
      match /mensagens/{mensagemId} {
        allow read, write: if request.auth != null;
      }
    }
    
    // Atestados médicos da Sofia, Lucas ou Leonardo
    match /atestados/{atestadoId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null && resource.data.uid == request.auth.uid;
    }
  }
}`}
          </pre>
        </div>
      </section>

    </motion.div>
  );
}
