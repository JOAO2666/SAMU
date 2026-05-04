import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Phone, Weight, Activity, Heart, CreditCard, ChevronLeft, Save, Upload, Info, Shield } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from '../types';

interface ProfileProps {
  onBack: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ onBack }) => {
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    displayName: auth.currentUser?.displayName || '',
    photoURL: auth.currentUser?.photoURL || '',
    phone: '',
    emergencyContact: '',
    age: undefined,
    weight: undefined,
    healthConditions: '',
    bloodType: '',
    susCardURL: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (auth.currentUser) {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(prev => ({ ...prev, ...docSnap.data() }));
        }
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;

    // Validation
    if (profile.age !== undefined && profile.age <= 0) {
      alert('Por favor, insira uma idade válida (maior que zero).');
      return;
    }
    if (profile.weight !== undefined && profile.weight <= 0) {
      alert('Por favor, insira um peso válido (maior que zero).');
      return;
    }

    const validBloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''];
    if (profile.bloodType && !validBloodTypes.includes(profile.bloodType)) {
      alert('Tipo sanguíneo inválido.');
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'users', auth.currentUser.uid), {
        ...profile,
        uid: auth.currentUser.uid,
        updatedAt: new Date()
      }, { merge: true });
      alert('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="space-y-8 pb-32">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white/5 rounded-xl text-white/50 hover:text-white">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-2xl font-black tracking-tight">MEU PERFIL</h2>
          <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Dados de Saúde & Digital SUS</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 bg-neutral-900 p-8 rounded-[40px] border border-white/10 shadow-2xl">
        <div className="relative group">
          <img 
            src={profile.photoURL || `https://ui-avatars.com/api/?name=${profile.displayName}`} 
            className="w-24 h-24 rounded-full border-4 border-rose-600/20 object-cover"
            alt="Profile"
          />
          <button className="absolute bottom-0 right-0 p-2 bg-rose-600 rounded-lg shadow-lg">
            <Upload className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="text-center">
          <input 
            className="bg-transparent text-xl font-bold text-center border-b border-transparent focus:border-rose-500 outline-none w-full"
            value={profile.displayName || ''}
            onChange={(e) => setProfile(p => ({ ...p, displayName: e.target.value }))}
            placeholder="Seu Nome Completo"
          />
          <p className="text-xs text-white/30 uppercase tracking-widest mt-1">Usuário SAMU Digital</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-rose-500 uppercase tracking-[0.2em] px-2">Informações Pessoais</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/5 p-4 rounded-3xl border border-white/10 space-y-2">
            <span className="text-[10px] text-white/40 font-bold uppercase">Idade</span>
            <input 
              type="number"
              min="1"
              value={profile.age || ''}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (e.target.value === '' || val > 0) {
                  setProfile(p => ({ ...p, age: e.target.value === '' ? undefined : val }));
                }
              }}
              className="bg-transparent w-full font-bold outline-none text-lg"
              placeholder="Ex: 25"
            />
          </div>
          <div className="bg-white/5 p-4 rounded-3xl border border-white/10 space-y-2">
            <span className="text-[10px] text-white/40 font-bold uppercase">Peso (kg)</span>
            <input 
              type="number"
              min="1"
              value={profile.weight || ''}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (e.target.value === '' || val > 0) {
                  setProfile(p => ({ ...p, weight: e.target.value === '' ? undefined : val }));
                }
              }}
              className="bg-transparent w-full font-bold outline-none text-lg"
              placeholder="Ex: 75"
            />
          </div>
        </div>

        <div className="bg-white/5 p-6 rounded-[32px] border border-white/10 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-rose-500">
              <Activity className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase">Problemas de Saúde / Alergias</span>
            </div>
            <textarea 
              value={profile.healthConditions || ''}
              onChange={(e) => setProfile(p => ({ ...p, healthConditions: e.target.value }))}
              className="bg-transparent w-full h-24 outline-none text-sm resize-none"
              placeholder="Ex: Diabético, Alérgico a Penicilina..."
            />
          </div>
          <div className="flex items-center justify-between border-t border-white/5 pt-4">
            <div className="flex items-center gap-2 text-red-500">
              <Heart className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase">Tipo Sanguíneo</span>
            </div>
            <select 
              value={profile.bloodType || ''}
              onChange={(e) => setProfile(p => ({ ...p, bloodType: e.target.value }))}
              className="bg-black text-xs font-bold p-2 rounded-lg border border-white/10 outline-none"
            >
              <option value="">Não sei</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <h3 className="text-sm font-bold text-blue-500 uppercase tracking-[0.2em] px-2 pt-4">Cartão SUS Virtual</h3>
        <div className="bg-gradient-to-br from-blue-600/20 to-emerald-600/20 p-6 rounded-[32px] border border-blue-500/30 space-y-6">
          <div className="flex items-center justify-between">
            <CreditCard className="w-8 h-8 text-blue-500" />
            <div className="text-right">
              <p className="text-[10px] font-black tracking-widest text-blue-400">SUS DIGITAL</p>
              <p className="text-[8px] text-white/40">SISTEMA ÚNICO DE SAÚDE</p>
            </div>
          </div>
          
          <div className="aspect-[1.58/1] bg-black/40 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 relative overflow-hidden group">
            {profile.susCardURL ? (
              <img src={profile.susCardURL} className="w-full h-full object-cover" alt="SUS Card" />
            ) : (
              <>
                <Upload className="w-6 h-6 text-white/20 group-hover:text-blue-500 transition-colors" />
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Anexar foto do cartão</p>
              </>
            )}
            <input 
              type="file" 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              accept="image/*"
              onChange={(e) => {
                // Mock upload logic
                const file = e.target.files?.[0];
                if (file) {
                  const url = URL.createObjectURL(file);
                  setProfile(p => ({ ...p, susCardURL: url }));
                }
              }}
            />
          </div>
          <p className="text-[9px] text-white/30 text-center leading-relaxed">
            Uma foto do seu cartão SUS cadastrada agiliza o preenchimento de formulários na chegada ao hospital.
          </p>
        </div>
      </div>

      <button 
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-rose-600 py-6 rounded-[32px] font-black text-lg shadow-2xl shadow-rose-600/30 flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50"
      >
        <Save className="w-6 h-6" />
        {saving ? 'SALVANDO...' : 'ATUALIZAR MEUS DADOS'}
      </button>

      {/* Info Alunos */}
      <div className="bg-white/5 p-6 rounded-[32px] border border-white/5 space-y-4">
        <div className="flex items-center gap-3 text-blue-400">
          <Info className="w-5 h-5" />
          <h4 className="text-xs font-black uppercase tracking-widest">Sobre o Desenvolvimento</h4>
        </div>
        <p className="text-[10px] leading-relaxed text-white/40">
          Este aplicativo é um projeto de extensão desenvolvido por alunos de <span className="text-white font-bold">Engenharia da Computação</span> focado em cidades inteligentes e suporte à saúde pública de Juazeiro-BA.
        </p>
        <div className="flex flex-wrap gap-2">
          {['Dev Mobile', 'Eng. Software', 'UX/UI', 'Sistemas Embarcados'].map(t => (
            <span key={t} className="text-[8px] bg-white/5 px-2 py-1 rounded-full uppercase font-bold text-white/20">{t}</span>
          ))}
        </div>
      </div>

      {/* Spam Warning */}
      <div className="p-6 bg-red-600/10 border border-red-600/30 rounded-[32px] flex items-start gap-4">
        <div className="bg-red-600 p-2 rounded-lg shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-black text-red-500 uppercase tracking-tighter">Aviso Importante (Lei 5.174/23)</p>
          <p className="text-[10px] text-white/40 leading-relaxed font-medium">
            Trote é crime! O uso indevido deste sistema gera multa de até 2 salários mínimos e processos administrativos por falsa comunicação de crime.
          </p>
        </div>
      </div>
    </div>
  );
};
