import React, { useState, useRef, useEffect } from 'react';
import { Conversation, Message, Student } from '../types';
import { subscribeToChats, subscribeToMessages, sendChatMessage } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

interface ChatViewProps {
  currentUserRole?: 'parent' | 'teacher';
  activeStudent?: Student;
}

export default function ChatView({ currentUserRole = 'parent', activeStudent }: ChatViewProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string>('marcos');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Subscribe to Chats structure from Firestore
  useEffect(() => {
    const unsub = subscribeToChats((loadedChats) => {
      setConversations(loadedChats);
      // Select first chat if activeChatId doesn't exist
      if (loadedChats.length > 0) {
        const found = loadedChats.find(c => c.active);
        const targetId = found ? found.id : loadedChats[0].id;
        setActiveChatId(targetId);
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to active chats messages
  useEffect(() => {
    if (!activeChatId) return;
    const unsub = subscribeToMessages(activeChatId, (loadedMsgs) => {
      setMessages(loadedMsgs);
    });
    return () => unsub();
  }, [activeChatId]);

  // Compute active conversation metadata
  const activeChat = conversations.find(c => c.id === activeChatId) || conversations[0];

  // Auto scroll of messaging viewport
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, conversations]);

  const selectConversation = (id: string) => {
    setActiveChatId(id);
    setConversations(conversations.map(c => ({
      ...c,
      active: c.id === id
    })));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChatId || !activeChat) return;

    const mySenderId = currentUserRole === 'parent' ? 'parent' : activeChatId;
    const mySenderName = currentUserRole === 'parent'
      ? (activeStudent ? `${activeStudent.name} (Responsável)` : 'Sofia Martins (Mãe)')
      : 'Professora Marta';
    
    const mySenderRole = currentUserRole === 'parent' ? 'Responsável' : 'Professora';
    const myAvatar = currentUserRole === 'parent'
      ? (activeStudent ? activeStudent.avatarUrl : 'https://lh3.googleusercontent.com/aida-public/AB6AXuCdTsBpNqB5vJLYq5ukz-ucjHfRIY9tT77qje3nWAHDpNKCwAmRBsAVzKD0eoTXOs-KLYGuS5PTdGs7ah5VuBJ6cdYBFZl3xT-QFZu3Cs52wzxZLmGpGmXxcBfjFVPeupdQEiAnEDK81FokgLDdejKP-edu5kmbOuvXDs7jub9JRAABkS6m4Zv7kO7ndsjBpPLbmLF1N92N_dagKUcx2OMA_--FbZejV00-M9IA-QbHiEomsEFF9CuXUnqZ_5Cm5hQDjt7LpZOh6js')
      : 'https://lh3.googleusercontent.com/aida-public/AB6AXuAt6TmlyrxcyiroLAMINscDosmT05c4rmGJZ-QywIfGt0Mn4deSjZ60yBiFqc2X_OZTojMDnthTcc3HdrVLWsOvONb47EK4fl8_2CEmJd7Ic4X7xhYNiCUAON1mSOyfRBnfA6iGB0SUW_XjbJw03MI6GcUgs6UDVETHKG9O-pS1gDi2DJKaoFY3jWsyYFbQxSfr2HmHSTBLaG8ZRYrmP0YHGCSTwkLl1jmZ5_DA_LvT9_gA_Txut5u9AmY2Q_-5nyJWmrsWZlUtV8c';

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      senderId: mySenderId,
      senderName: mySenderName,
      senderRole: mySenderRole,
      avatarUrl: myAvatar,
      text: inputText,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      seenByMarcos: false
    };

    setInputText('');
    await sendChatMessage(activeChatId, newMessage);

    // If Parent submits, generate a supportive simulated responder notification after a delay
    if (currentUserRole === 'parent') {
      setTimeout(async () => {
        const responseMessage: Message = {
          id: `msg_resp_${Date.now() + 1}`,
          senderId: activeChatId,
          senderName: activeChat.name,
          senderRole: activeChat.subject || 'Coordenador Acadêmico',
          avatarUrl: activeChat.avatarUrl,
          text: `Agradeço a mensagem! Entrarei em contato em breve para alinharmos qualquer dúvida e auxiliar no acompanhamento acadêmico.`,
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };
        await sendChatMessage(activeChatId, responseMessage);
      }, 4000);
    }
  };

  if (!activeChat) {
    return (
      <div className="flex h-full items-center justify-center text-slate-400 text-xs">
        Carregando canais de comunicação com Firestore...
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col md:flex-row h-[78vh] rounded-2xl overflow-hidden border border-outline-variant dark:border-outline bg-white dark:bg-slate-900 shadow-sm"
    >
      
      {/* Conversations Left Panel */}
      <section className="w-full md:w-80 lg:w-96 border-r border-[#e5eeff] dark:border-slate-800 flex flex-col h-full bg-slate-50 dark:bg-slate-900/45">
        <div className="p-4 border-b border-[#e5eeff] dark:border-slate-800">
          <div className="relative">
            <input
              type="text"
              placeholder="Pesquisar conversas..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-outline-variant dark:border-slate-750 text-slate-800 dark:text-slate-200 rounded-full text-sm outline-none focus:ring-2 focus:ring-[#fcd400]"
            />
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-[20px]">search</span>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {conversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => selectConversation(conv.id)}
              className={`p-4 flex gap-3 cursor-pointer transition-colors ${
                conv.id === activeChatId
                  ? 'bg-slate-150/40 dark:bg-slate-800/40 border-l-4 border-[#fcd400]'
                  : 'hover:bg-slate-100/50 dark:hover:bg-slate-800/20'
              }`}
            >
              <img
                src={conv.avatarUrl}
                alt={conv.name}
                className="w-11 h-11 rounded-full border border-slate-100 object-cover"
              />
              <div className="flex-grow min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <h4 className="text-xs font-bold text-[#031636] dark:text-[#b6c6f0] truncate">{conv.name}</h4>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">{conv.time}</span>
                </div>
                <p className="text-[10px] text-indigo-500 font-semibold truncate leading-none mb-1">{conv.subject}</p>
                <p className="text-xs text-slate-500 truncate">{conv.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Messaging Pane */}
      <section className="flex-grow flex flex-col h-full bg-slate-50/20 dark:bg-slate-900/10">
        
        {/* Chat Header */}
        <header className="p-4 bg-white dark:bg-slate-900 border-b border-[#e5eeff] dark:border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={activeChat.avatarUrl}
                alt={activeChat.name}
                className="w-10 h-10 rounded-full border border-slate-100 object-cover"
              />
              {activeChat.online && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#031636] dark:text-[#b6c6f0]">{activeChat.name}</h3>
              <p className="text-[10px] text-slate-400 font-medium">{activeChat.subject} • {activeChat.online ? 'Online' : 'Offline'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="p-2 text-slate-400 hover:text-[#031636] rounded-full hover:bg-slate-100/50 transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-[20px]">phone</span>
            </button>
            <button className="p-2 text-slate-400 hover:text-[#031636] rounded-full hover:bg-slate-100/50 transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-[20px]">info</span>
            </button>
          </div>
        </header>

        {/* Messaging Timeline */}
        <div className="flex-grow overflow-y-auto p-5 space-y-4 flex flex-col">
          <div className="flex justify-center mb-2">
            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Linha Direta de Comunicação
            </span>
          </div>

          <AnimatePresence initial={false}>
            {messages.map(msg => {
              const isSent = (currentUserRole === 'parent' && msg.senderId === 'parent') || 
                             (currentUserRole === 'teacher' && msg.senderId !== 'parent');
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`flex flex-col max-w-[80%] ${isSent ? 'self-end items-end' : 'self-start items-start'}`}
                >
                  <div className={`p-3.5 rounded-2xl shadow-xs border text-xs leading-relaxed ${
                    isSent
                      ? 'bg-[#031636] text-white border-transparent'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-150 dark:border-slate-850'
                  }`}>
                    <p className="font-semibold text-[10px] opacity-75 mb-1">{msg.senderName}</p>
                    <p className="font-medium whitespace-pre-wrap">{msg.text}</p>
                    
                    {/* Attachment preview if any */}
                    {msg.attachment && (
                      <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3 cursor-pointer hover:border-[#fcd400] transition-colors group">
                        <div className="w-10 h-10 bg-red-500/10 text-red-500 flex items-center justify-center rounded-lg">
                          <span className="material-symbols-outlined text-[22px]">description</span>
                        </div>
                        <div className="flex-grow overflow-hidden text-slate-800 dark:text-slate-300">
                          <p className="text-xs font-bold truncate">{msg.attachment.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{msg.attachment.size} • {msg.attachment.type}</p>
                        </div>
                        <span className="material-symbols-outlined text-slate-400 group-hover:text-[#fcd400] transition-colors text-[20px]">download</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 px-1">
                    <span className="text-[9px] text-slate-400">{msg.time}</span>
                    {isSent && (
                      <span className="text-[9px] text-emerald-500 font-bold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-sm">done_all</span>
                        Lido
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Footer */}
        <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-slate-900 border-t border-[#e5eeff] dark:border-slate-800">
          <div className="flex items-center gap-3 max-w-4xl mx-auto">
            <button type="button" className="p-2.5 text-slate-400 hover:text-indigo-600 rounded-full hover:bg-slate-100 focus:outline-none transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-[22px]">attach_file</span>
            </button>
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Digite sua mensagem acadêmica aqui..."
              className="flex-1 bg-slate-50 dark:bg-slate-800 border border-outline-variant dark:border-slate-750 text-slate-800 dark:text-slate-200 text-sm rounded-full py-3 px-5 outline-none focus:ring-2 focus:ring-[#fcd400]"
            />
            <button
              type="submit"
              className="p-3 bg-[#fcd400] hover:bg-[#ebd300] text-[#031636] rounded-full shadow-md hover:scale-105 active:scale-95 transition-all text-center flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
            </button>
          </div>
        </form>

      </section>
    </motion.div>
  );
}
