import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Clock, MapPin, CheckCircle2, AlertTriangle, Activity, Calendar } from 'lucide-react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/error-handler';
import { EmergencyRequest, EmergencyStatus } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface HistoryProps {
  onBack: () => void;
}

export const History: React.FC<HistoryProps> = ({ onBack }) => {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!auth.currentUser) return;
      const q = query(
        collection(db, 'emergencyRequests'),
        where('userId', '==', auth.currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      
      try {
        const querySnapshot = await getDocs(q);
        const docs: EmergencyRequest[] = [];
        querySnapshot.forEach((doc) => {
          docs.push({ ...doc.data() as EmergencyRequest, id: doc.id });
        });
        setRequests(docs);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'emergencyRequests');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const statusIcons: Record<EmergencyStatus, { icon: any, color: string }> = {
    pending: { icon: Clock, color: 'text-yellow-500' },
    dispatched: { icon: Activity, color: 'text-blue-500' },
    at_scene: { icon: Activity, color: 'text-green-500' },
    transporting: { icon: Activity, color: 'text-purple-500' },
    completed: { icon: CheckCircle2, color: 'text-emerald-500' },
    cancelled: { icon: AlertTriangle, color: 'text-rose-500' }
  };

  return (
    <div className="space-y-8 pb-32">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white/5 rounded-xl text-white/50 hover:text-white transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-2xl font-black tracking-tight uppercase">Histórico</h2>
          <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Registro de Chamados SAMU</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-white/5 rounded-3xl animate-pulse border border-white/5" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-neutral-900 rounded-[40px] p-12 border border-white/10 text-center space-y-4">
          <div className="w-16 h-16 bg-white/5 rounded-2xl mx-auto flex items-center justify-center">
            <Activity className="w-8 h-8 text-white/10" />
          </div>
          <p className="text-sm font-bold text-white/40 uppercase tracking-widest leading-relaxed">Nenhum chamado <br/> registrado ainda</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req, idx) => (
            <motion.div
              key={req.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-neutral-900 border border-white/10 rounded-[32px] p-6 hover:border-white/20 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl bg-black/40 ${statusIcons[req.status].color}`}>
                    {React.createElement(statusIcons[req.status].icon, { className: "w-5 h-5" })}
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-tighter capitalize">{req.triage.type}</p>
                    <div className="flex items-center gap-1.5 opacity-40">
                      <Calendar className="w-3 h-3" />
                      <span className="text-[10px] font-bold">
                        {req.createdAt?.seconds 
                          ? format(new Date(req.createdAt.seconds * 1000), "dd MMM, HH:mm", { locale: ptBR })
                          : 'Recentemente'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border border-current bg-black/20 ${statusIcons[req.status].color}`}>
                  {req.status}
                </div>
              </div>

              <div className="flex items-center gap-2 text-white/30">
                <MapPin className="w-4 h-4" />
                <p className="text-[10px] font-medium leading-none truncate">
                  Coord: {req.location.latitude.toFixed(4)}, {req.location.longitude.toFixed(4)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
