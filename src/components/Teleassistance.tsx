import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, VideoOff, Mic, MicOff, PhoneOff, AlertCircle, Heart, Activity, Shield } from 'lucide-react';

interface TeleassistanceProps {
  onClose: () => void;
}

export const Teleassistance: React.FC<TeleassistanceProps> = ({ onClose }) => {
  const [active, setActive] = useState(false);
  const [mode, setMode] = useState<'select' | 'video' | 'chat'>('select');
  const [instructionStep, setInstructionStep] = useState(0);
  const [messages, setMessages] = useState<{ text: string, sender: 'user' | 'central' }[]>([
    { text: "Central SAMU Juazeiro online. Como posso ajudar?", sender: 'central' }
  ]);
  const [input, setInput] = useState('');

  const instructions = [
    "Mantenha a calma, o médico regulador está te vendo.",
    "Verifique se o local é seguro antes de se aproximar.",
    "Cheque a pulsação da vítima no pescoço.",
    "Inicie compressões torácicas: 100 por minuto."
  ];

  useEffect(() => {
    if (mode === 'video') {
      const timer = setTimeout(() => setActive(true), 1500);
      const interval = setInterval(() => {
        setInstructionStep(prev => (prev + 1) % instructions.length);
      }, 5000);
      return () => { clearTimeout(timer); clearInterval(interval); };
    }
  }, [mode]);

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { text: input, sender: 'user' }]);
    setInput('');
    setTimeout(() => {
      setMessages(prev => [...prev, { text: "Entendido, estamos visualizando sua localização.", sender: 'central' }]);
    }, 1000);
  };

  if (mode === 'select') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-8 font-sans"
      >
        <div className="w-full max-w-xs space-y-8">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-rose-600 rounded-2xl mx-auto flex items-center justify-center shadow-2xl">
              <Activity className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black italic tracking-tighter">TELEASSISTÊNCIA</h3>
            <p className="text-xs text-white/40 uppercase tracking-widest leading-relaxed">Escolha um canal de suporte</p>
          </div>

          <div className="grid gap-4">
            <button 
              onClick={() => setMode('video')}
              className="p-6 bg-white rounded-3xl text-black flex items-center gap-4 group transition-all active:scale-95"
            >
              <div className="p-3 bg-rose-600 rounded-xl text-white group-hover:scale-110 transition-transform">
                <Video className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-black text-lg tracking-tight">Chamada de Vídeo</p>
                <p className="text-[10px] font-bold text-black/40 uppercase">Acesso direto ao médico</p>
              </div>
            </button>

            <button 
              onClick={() => setMode('chat')}
              className="p-6 bg-neutral-900 border border-white/10 rounded-3xl flex items-center gap-4 transition-all active:scale-95"
            >
              <div className="p-3 bg-white/10 rounded-xl text-white">
                <Heart className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-black text-lg tracking-tight text-white">Chat em Tempo Real</p>
                <p className="text-[10px] font-bold text-white/40 uppercase">Instruções por texto</p>
              </div>
            </button>
          </div>

          <button onClick={onClose} className="w-full py-4 text-white/30 text-xs font-bold uppercase tracking-[0.3em]">Voltar ao Monitoramento</button>
        </div>
      </motion.div>
    );
  }

  if (mode === 'chat') {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black flex flex-col font-sans"
      >
        <header className="p-6 border-b border-white/10 flex items-center justify-between bg-neutral-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <p className="font-black text-sm tracking-tight uppercase">Chat de Emergência</p>
              <p className="text-[10px] text-green-500 font-bold uppercase">Operador Ativo</p>
            </div>
          </div>
          <button onClick={() => setMode('select')} className="text-white/40 hover:text-white uppercase text-[10px] font-black">X Sair</button>
        </header>

        <div className="flex-1 p-6 space-y-4 overflow-y-auto">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${
                m.sender === 'user' ? 'bg-rose-600 text-white rounded-br-none' : 'bg-neutral-800 text-white/90 rounded-bl-none'
              }`}>
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 bg-neutral-900/50 border-t border-white/5 backdrop-blur-xl">
          <div className="flex gap-2 bg-black/40 p-2 rounded-[24px] border border-white/10">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Digite aqui sua dúvida..."
              className="flex-1 bg-transparent px-4 outline-none text-sm font-medium"
            />
            <button 
              onClick={handleSend}
              className="bg-rose-600 px-6 py-3 rounded-[16px] text-xs font-black uppercase tracking-widest hover:bg-rose-500 transition-colors"
            >
              Enviar
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col font-sans"
    >
      {/* Video Sim */}
      <div className="flex-1 relative bg-neutral-900 flex items-center justify-center overflow-hidden">
        {!active ? (
          <div className="flex flex-col items-center gap-4 text-rose-500 animate-pulse">
            <Video className="w-16 h-16" />
            <p className="font-black tracking-widest text-sm uppercase">Conectando Central...</p>
          </div>
        ) : (
          <div className="absolute inset-0">
            {/* Mock Doctor Video */}
            <img 
              src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80" 
              className="w-full h-full object-cover opacity-80"
              alt="Medical Support"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
            
            {/* User PIP */}
            <div className="absolute top-6 right-6 w-32 h-44 bg-neutral-800 rounded-2xl border-2 border-white/20 overflow-hidden shadow-2xl">
              <div className="w-full h-full bg-neutral-700 flex items-center justify-center">
                <VideoOff className="w-8 h-8 text-white/20" />
              </div>
            </div>

            {/* Instruction Overlay */}
            <div className="absolute bottom-32 left-6 right-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={instructionStep}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl flex items-start gap-4"
                >
                  <div className="bg-rose-600 p-2 rounded-lg">
                    <Heart className="w-6 h-6 text-white fill-current animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-rose-500 tracking-widest mb-1">Dica de Primeiros Socorros</p>
                    <p className="text-lg font-bold leading-tight">{instructions[instructionStep]}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="h-32 bg-black flex items-center justify-center gap-6">
        <button className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors">
          <Mic className="w-6 h-6" />
        </button>
        <button 
          onClick={onClose}
          className="w-20 h-20 bg-rose-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-rose-600/40 transform active:scale-95 transition-transform"
        >
          <PhoneOff className="w-10 h-10" />
        </button>
        <button className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors">
          <Video className="w-6 h-6" />
        </button>
      </div>

      {/* Identity Label */}
      <div className="absolute top-8 left-8 flex items-center gap-3">
        <div className="bg-rose-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter">CENTRAL SAMU</div>
        <div className="flex items-center gap-1.5 text-white/60">
          <AlertCircle className="w-4 h-4" />
          <span className="text-xs font-medium">Médico Dr. Mendes</span>
        </div>
      </div>
    </motion.div>
  );
};
