import React from 'react';
import { motion } from 'motion/react';
import { Info, Code, Shield, Heart, Users, ChevronLeft, MapPin } from 'lucide-react';

interface AboutProps {
  onBack: () => void;
}

export const About: React.FC<AboutProps> = ({ onBack }) => {
  return (
    <div className="space-y-8 pb-32">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white/5 rounded-xl text-white/50 hover:text-white">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-2xl font-black tracking-tight uppercase">Sobre o App</h2>
          <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">SAMU Digital Juazeiro</p>
        </div>
      </div>

      <div className="bg-neutral-900 rounded-[40px] p-8 border border-white/10 space-y-6">
        <div className="space-y-4">
          <div className="w-16 h-16 bg-rose-600 rounded-2xl flex items-center justify-center shadow-2xl">
            <Shield className="w-10 h-10 text-white fill-current" />
          </div>
          <h3 className="text-xl font-black italic tracking-tighter">INOVAÇÃO NO SALVAMENTO</h3>
          <p className="text-sm text-white/60 leading-relaxed font-medium">
            O SAMU Digital é uma plataforma de vanguarda projetada para reduzir o tempo de resposta em emergências médicas em Juazeiro, Bahia. Através da geolocalização e protocolos de triagem digital, conectamos o cidadão diretamente à central de regulação.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-rose-500">
              <MapPin className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Localização</span>
            </div>
            <p className="text-xs text-white/40">Juazeiro - BA</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-rose-500">
              <Heart className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Objetivo</span>
            </div>
            <p className="text-xs text-white/40">Salvar Vidas</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3 px-2">
          <Code className="w-5 h-5 text-blue-500" />
          <h4 className="text-xs font-black uppercase tracking-[0.2em]">Equipe de Desenvolvimento</h4>
        </div>
        
        <div className="bg-white/5 rounded-[32px] p-6 border border-white/10 flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-600/20 rounded-2xl flex items-center justify-center">
            <Users className="w-8 h-8 text-blue-500" />
          </div>
          <div>
            <p className="font-black text-lg tracking-tight">Engenharia da Computação</p>
            <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Projeto de Extensão Acadêmica</p>
          </div>
        </div>

        <p className="text-[10px] text-white/30 leading-relaxed px-4">
          Este software foi concebido por alunos de Engenharia da Computação, unindo tecnologia de ponta e impacto social. O projeto foca em <span className="text-white">Cidades Inteligentes</span> e no aprimoramento da infraestrutura de saúde urbana da região do Vale do São Francisco.
        </p>
      </div>

      <div className="p-8 bg-gradient-to-br from-neutral-800 to-black rounded-[40px] border border-white/5 text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-white/5 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.3em] text-white/20">
          Versão 2.4.0-Stable
        </div>
        <p className="text-[10px] text-white/20 uppercase tracking-widest font-mono">
          &copy; 2026 Alunos de Engenharia de Computação <br/>
          Parceria com Secretaria de Saúde de Juazeiro
        </p>
      </div>
    </div>
  );
};
