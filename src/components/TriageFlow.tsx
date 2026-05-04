import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EmergencyType, AgeRange, TriageData } from '../types';
import { AlertCircle, User, Activity, Baby, Users, HeartPulse } from 'lucide-react';

interface TriageFlowProps {
  data: TriageData;
  onChange: (data: Partial<TriageData>) => void;
  onNext: () => void;
  onBack: () => void;
  step: number;
}

export const TriageFlow: React.FC<TriageFlowProps> = ({ data, onChange, onNext, onBack, step }) => {
  const emergencyTypes: { id: EmergencyType; label: string; icon: any; color: string }[] = [
    { id: 'clinical', label: 'Clínico (Dor, Desmaio)', icon: HeartPulse, color: 'text-blue-500' },
    { id: 'trauma', label: 'Trauma (Acidente, Queda)', icon: AlertCircle, color: 'text-orange-500' },
    { id: 'obstetric', label: 'Obstétrico (Parto, Gestante)', icon: Baby, color: 'text-pink-500' },
    { id: 'psychiatric', label: 'Psiquiátrico (Surto)', icon: Activity, color: 'text-purple-500' },
  ];

  const ageRanges: { id: AgeRange; label: string; icon: any }[] = [
    { id: 'child', label: 'Criança', icon: Baby },
    { id: 'adult', label: 'Adulto', icon: User },
    { id: 'elderly', label: 'Idoso', icon: Users },
  ];

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h2 className="text-xl font-bold">Tipo de Ocorrência</h2>
            <div className="grid gap-3">
              {emergencyTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => { onChange({ type: type.id }); onNext(); }}
                  className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                    data.type === type.id 
                    ? 'border-rose-500 bg-rose-500/10' 
                    : 'border-white/10 bg-neutral-900/50 hover:border-white/20'
                  }`}
                >
                  <div className={`p-3 rounded-xl bg-black/40 ${type.color}`}>
                    <type.icon className="w-6 h-6" />
                  </div>
                  <span className="font-bold">{type.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-bold">Estado da Vítima</h2>
            
            <div className="space-y-4">
              <label className="block space-y-2">
                <span className="text-sm text-white/60">A vítima está consciente?</span>
                <div className="flex gap-2">
                  {[true, false].map((val) => (
                    <button
                      key={String(val)}
                      onClick={() => onChange({ consciousness: val })}
                      className={`flex-1 p-4 rounded-xl border-2 font-bold transition-all ${
                        data.consciousness === val 
                        ? 'border-rose-500 bg-rose-500/10' 
                        : 'border-white/10 bg-neutral-900/50'
                      }`}
                    >
                      {val ? 'SIM' : 'NÃO'}
                    </button>
                  ))}
                </div>
              </label>

              <label className="block space-y-2">
                <span className="text-sm text-white/60">Está respirando?</span>
                <div className="flex gap-2">
                  {[true, false].map((val) => (
                    <button
                      key={String(val)}
                      onClick={() => onChange({ breathing: val })}
                      className={`flex-1 p-4 rounded-xl border-2 font-bold transition-all ${
                        data.breathing === val 
                        ? 'border-rose-500 bg-rose-500/10' 
                        : 'border-white/10 bg-neutral-900/50'
                      }`}
                    >
                      {val ? 'SIM' : 'NÃO'}
                    </button>
                  ))}
                </div>
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={onBack}
                className="flex-1 p-4 rounded-xl border border-white/10 font-bold text-white/60"
              >
                Voltar
              </button>
              <button 
                onClick={onNext}
                className="flex-1 p-4 rounded-xl bg-rose-600 font-bold"
              >
                Próximo
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-bold">Informações Adicionais</h2>
            
            <div className="space-y-4">
              <label className="block space-y-3">
                <span className="text-sm text-white/60">Idade Aproximada</span>
                <div className="grid grid-cols-3 gap-2">
                  {ageRanges.map((range) => (
                    <button
                      key={range.id}
                      onClick={() => onChange({ ageRange: range.id })}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                        data.ageRange === range.id 
                        ? 'border-rose-500 bg-rose-500/10 text-rose-500' 
                        : 'border-white/10 bg-neutral-900/50 text-white'
                      }`}
                    >
                      <range.icon className="w-6 h-6" />
                      <span className="text-[10px] uppercase font-bold">{range.label}</span>
                    </button>
                  ))}
                </div>
              </label>

              <label className="block space-y-2">
                <span className="text-sm text-white/60">Descreva o que aconteceu (opcional)</span>
                <textarea
                  value={data.description}
                  onChange={(e) => onChange({ description: e.target.value })}
                  placeholder="Ex: Caiu da escada e bateu a cabeça..."
                  className="w-full h-32 bg-neutral-900 border border-white/10 rounded-xl p-4 text-sm focus:border-rose-500 outline-none"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={onBack}
                className="flex-1 p-4 rounded-xl border border-white/10 font-bold text-white/60"
              >
                Voltar
              </button>
              <button 
                onClick={onNext}
                className="flex-1 p-4 rounded-xl bg-green-600 font-bold shadow-lg shadow-green-900/20"
              >
                REVISAR PEDIDO
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
