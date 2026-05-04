import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, orderBy, limit, setDoc, doc, updateDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { Layout } from './components/Layout';
import { Login } from './components/Login';
import { MapComponent } from './components/MapComponent';
import { TriageFlow } from './components/TriageFlow';
import { Teleassistance } from './components/Teleassistance';
import { Profile } from './components/Profile';
import { About } from './components/About';
import { History } from './components/History';
import { EmergencyRequest, TriageData, EmergencyStatus, Ambulance, RouteData } from './types';
import { handleFirestoreError, OperationType } from './lib/error-handler';
import { getRoute, generateMockAmbulances } from './services/logisticsService';
import { ShieldCheck, Truck, Clock, AlertTriangle, CheckCircle2, WifiOff, Video, MapPin, Gauge, Star, XCircle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { requestNotificationPermission, sendNotification } from './services/notificationService';
import { getCurrentLocation } from './services/locationService';
import { App as CapacitorApp } from '@capacitor/app';

const JUAZEIRO_COORDS: [number, number] = [-9.4116, -40.5011];

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState<'main' | 'profile' | 'about' | 'history'>('main');
  const [authLoading, setAuthLoading] = useState(true);
  const [step, setStep] = useState(0); 
  const [location, setLocation] = useState<[number, number]>(JUAZEIRO_COORDS);
  const [triage, setTriage] = useState<TriageData>({
    type: 'clinical',
    consciousness: true,
    breathing: true,
    ageRange: 'adult',
    description: ''
  });
  const [activeRequest, setActiveRequest] = useState<EmergencyRequest | null>(null);
  const [prevStatus, setPrevStatus] = useState<EmergencyStatus | null>(null);
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [assignedAmbulance, setAssignedAmbulance] = useState<Ambulance | null>(null);
  const [route, setRoute] = useState<RouteData | null>(null);
  const [showTeleassistance, setShowTeleassistance] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [loading, setLoading] = useState(false);
  const [networkError, setNetworkError] = useState(false);

  useEffect(() => {
    if (activeRequest && prevStatus && activeRequest.status !== prevStatus) {
      const statusLabels: Record<EmergencyStatus, string> = {
        pending: 'Pendente',
        dispatched: 'Ambulância Despachada',
        at_scene: 'Ambulância no Local',
        transporting: 'Em Transporte',
        completed: 'Atendimento Concluído',
        cancelled: 'Chamado Cancelado'
      };
      
      sendNotification(
        'Atualização SAMU',
        `Status: ${statusLabels[activeRequest.status]}`
      );
    }
    if (activeRequest) {
      setPrevStatus(activeRequest.status);
    }
  }, [activeRequest?.status]);

  // Real-time listener for all ambulances
  useEffect(() => {
    const q = query(collection(db, 'ambulances'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const updatedAmbulances = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Ambulance[];
      setAmbulances(updatedAmbulances);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'ambulances');
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) {
        fetchActiveRequest(u.uid);
      }
    });

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    getCurrentLocation()
      .then(pos => setLocation(pos))
      .catch(err => console.warn('Location error', err));
      
    const appStateListener = CapacitorApp.addListener('appStateChange', ({ isActive }) => {
      console.log('App state changed. Is active?', isActive);
    });

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      appStateListener.then(listener => listener.remove());
    };
  }, []);

  // Ambulance Movement Simulation
  useEffect(() => {
    if (!user) return;
    
    const cleanup = initAmbulanceSimulation();
    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [user]);

  useEffect(() => {
    if (activeRequest?.status === 'pending') {
      const timer = setTimeout(() => {
        updateDoc(doc(db, 'emergencyRequests', activeRequest.id!), {
          status: 'dispatched',
          updatedAt: serverTimestamp()
        }).catch((error) => handleFirestoreError(error, OperationType.UPDATE, 'emergencyRequests'));
      }, 5000); // Transition after 5s
      return () => clearTimeout(timer);
    }
  }, [activeRequest]);

  useEffect(() => {
    if (activeRequest?.status === 'dispatched' && activeRequest.ambulanceId) {
      const amb = ambulances.find(a => a.id === activeRequest.ambulanceId);
      if (amb) {
        setAssignedAmbulance(amb);
        updateRoute(amb, activeRequest);
      }
    } else if (activeRequest?.status === 'pending') {
      // In a real app, ambulanceId would be null here. 
      // For demo, we might want to show the nearest anyway or wait.
    }
  }, [ambulances, activeRequest]);

  const updateRoute = async (amb: Ambulance, req: EmergencyRequest) => {
    const r = await getRoute(
      [amb.location.latitude, amb.location.longitude], 
      [req.location.latitude, req.location.longitude]
    );
    setRoute(r);
  };

  const initAmbulanceSimulation = () => {
    const mock = generateMockAmbulances(JUAZEIRO_COORDS);
    mock.forEach(amb => {
      setDoc(doc(db, 'ambulances', amb.id), amb).catch((error) => handleFirestoreError(error, OperationType.WRITE, 'ambulances'));
    });

    // Simulated movement that actually updates Firestore 
    const interval = setInterval(() => {
      mock.forEach(amb => {
        const newLat = amb.location.latitude + (Math.random() - 0.5) * 0.0002;
        const newLng = amb.location.longitude + (Math.random() - 0.5) * 0.0002;
        amb.location = { latitude: newLat, longitude: newLng };
        updateDoc(doc(db, 'ambulances', amb.id), {
          location: amb.location,
          updatedAt: serverTimestamp()
        }).catch((error) => handleFirestoreError(error, OperationType.UPDATE, 'ambulances'));
      });
    }, 4000);
    return () => clearInterval(interval);
  };

  const fetchActiveRequest = (uid: string) => {
    const q = query(
      collection(db, 'emergencyRequests'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const data = snapshot.docs[0].data() as EmergencyRequest;
        if (['pending', 'dispatched', 'at_scene', 'transporting'].includes(data.status)) {
          setActiveRequest({ ...data, id: snapshot.docs[0].id });
          setStep(5);
        }
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'emergencyRequests');
    });
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await requestNotificationPermission();
      const assignmentAmbulance = ambulances[0] || generateMockAmbulances(JUAZEIRO_COORDS)[0];
      const payload = {
        userId: user.uid,
        location: { latitude: location[0], longitude: location[1] },
        triage,
        status: 'pending' as EmergencyStatus,
        ambulanceId: assignmentAmbulance.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('NETWORK_TIMEOUT')), 5000)
      );
      
      await Promise.race([
        addDoc(collection(db, 'emergencyRequests'), payload),
        timeoutPromise
      ]);
    } catch (error: any) {
      if (error.message === 'NETWORK_TIMEOUT' || isOffline) {
        setNetworkError(true);
      } else {
        handleFirestoreError(error, OperationType.CREATE, 'emergencyRequests');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!activeRequest?.id) return;
    
    setLoading(true);
    try {
      await updateDoc(doc(db, 'emergencyRequests', activeRequest.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp()
      });
      setActiveRequest(null);
      setStep(0);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'emergencyRequests');
    } finally {
      setLoading(false);
    }
  };

  const statusConfig: Record<EmergencyStatus, { label: string, icon: any, color: string, desc: string }> = {
    pending: { label: 'Em Processamento', icon: Clock, color: 'text-yellow-500', desc: 'Sua solicitação está sendo enviada para a Central SAMU Juazeiro.' },
    dispatched: { label: 'Ambulância a Caminho', icon: Truck, color: 'text-blue-500', desc: 'Uma unidade de socorro foi designada e está se deslocando.' },
    at_scene: { label: 'Equipe no Local', icon: ShieldCheck, color: 'text-green-500', desc: 'O socorro chegou ao local indicado. Siga as instruções da equipe.' },
    transporting: { label: 'Vítima em Transporte', icon: Truck, color: 'text-purple-500', desc: 'A vítima está sendo encaminhada para a unidade de saúde.' },
    completed: { label: 'Ocorrência Encerrada', icon: CheckCircle2, color: 'text-emerald-500', desc: 'O atendimento foi finalizado.' },
    cancelled: { label: 'Cancelado', icon: AlertTriangle, color: 'text-rose-500', desc: 'Esta solicitação foi cancelada.' }
  };

  if (authLoading) return null;
  if (!user) return <Login />;

  return (
    <Layout onNavigate={setView} currentView={view}>
      <AnimatePresence>
        {showTeleassistance && (
          <Teleassistance onClose={() => setShowTeleassistance(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Profile onBack={() => setView('main')} />
          </motion.div>
        )}

        {view === 'about' && (
          <motion.div key="about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <About onBack={() => setView('main')} />
          </motion.div>
        )}

        {view === 'history' && (
          <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <History onBack={() => setView('main')} />
          </motion.div>
        )}

        {view === 'main' && (
          <motion.div key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {isOffline && (
              <div className="mb-6 p-4 bg-rose-500/20 border border-rose-500/50 rounded-2xl flex items-center gap-3 animate-pulse">
                <WifiOff className="w-6 h-6 text-rose-500" />
                <p className="text-xs font-bold uppercase tracking-tight">Modo Offline - Ligue 192 se necessário</p>
              </div>
            )}
            
            {/* Steps 0 to 5 content here */}
            {step === 0 && (
              <motion.div key="step0" className="flex flex-col gap-6 h-[calc(100vh-240px)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight">LOCAL DA EMERGÊNCIA</h2>
                  <p className="text-xs text-white/40 uppercase font-mono tracking-widest leading-relaxed">Confirme no mapa o local exato</p>
                </div>
                <MapComponent 
                  position={location} 
                  onPositionChange={setLocation} 
                  ambulances={ambulances}
                />
                <button 
                  onClick={() => setStep(1)}
                  className="w-full py-6 bg-rose-600 hover:bg-rose-500 rounded-3xl font-black text-lg shadow-2xl shadow-rose-900/40 transform active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                >
                  PROSSEGUIR COM TRIAGEM
                </button>
              </motion.div>
            )}

            {step >= 1 && step <= 3 && (
              <TriageFlow 
                step={step} 
                data={triage} 
                onChange={(d) => setTriage(prev => ({ ...prev, ...d }))}
                onNext={() => setStep(prev => prev + 1)}
                onBack={() => setStep(prev => prev - 1)}
              />
            )}

            {step === 4 && (
              <motion.div key="step4" className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight">REVISÃO FINAL</h2>
                  <p className="text-xs text-white/40 uppercase font-mono tracking-widest">Verifique os dados antes do envio</p>
                </div>
                
                <div className="bg-neutral-900 rounded-[32px] p-8 border border-white/10 space-y-6 shadow-2xl">
                  <div className="space-y-4">
                    <div className="flex justify-between border-b border-white/5 pb-4">
                      <span className="text-white/40 text-xs font-bold uppercase tracking-widest">Tipo</span>
                      <span className="font-black text-rose-500 uppercase tracking-tighter">{triage.type}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-4">
                      <span className="text-white/40 text-xs font-bold uppercase tracking-widest">Estado</span>
                      <span className="font-black tracking-tighter">{triage.consciousness ? 'CONSCIENTE' : 'INCONSCIENTE'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/40 text-xs font-bold uppercase tracking-widest">Vítima</span>
                      <span className="font-black tracking-tighter capitalize">{triage.ageRange}</span>
                    </div>
                  </div>
                </div>

                {networkError ? (
                  <div className="space-y-4">
                    <div className="bg-rose-500/20 border border-rose-500 rounded-[32px] p-6 text-center space-y-4">
                      <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
                      <h3 className="font-black text-xl text-rose-500 uppercase">Falha na Rede</h3>
                      <p className="text-sm font-medium">Não foi possível conectar aos servidores do SAMU.</p>
                    </div>
                    <a 
                      href="tel:192"
                      className="w-full py-7 bg-rose-600 hover:bg-rose-500 rounded-[32px] font-black text-xl shadow-2xl shadow-rose-900/60 flex items-center justify-center gap-4 active:scale-95 transition-all text-white uppercase tracking-tight"
                    >
                      Ligue 192 Imediatamente
                    </a>
                  </div>
                ) : (
                  <button 
                    onClick={handleSubmit} 
                    disabled={loading}
                    className="w-full py-7 bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-[32px] font-black text-xl shadow-2xl shadow-red-900/60 flex items-center justify-center gap-4 active:scale-95 transition-all text-white"
                  >
                    {loading ? 'ENVIANDO...' : (
                      <>
                        <ShieldCheck className="w-8 h-8" />
                        CONFIRMAR AGORA
                      </>
                    )}
                  </button>
                )}
              </motion.div>
            )}

            {step === 5 && activeRequest && (
              <motion.div key="step5" className="space-y-6 pb-12" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {/* Status Card */}
                <div className="bg-neutral-900 rounded-[40px] p-8 border border-white/10 shadow-2xl relative overflow-hidden">
                  <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 ${statusConfig[activeRequest.status].color.replace('text', 'bg')}`} />
                  
                  <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                    <div className={`w-24 h-24 rounded-full border-4 flex items-center justify-center ${statusConfig[activeRequest.status].color} border-current bg-black/40`}>
                      {React.createElement(statusConfig[activeRequest.status].icon, { className: "w-10 h-10" })}
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className={`text-3xl font-black uppercase tracking-tighter leading-none ${statusConfig[activeRequest.status].color}`}>
                        {statusConfig[activeRequest.status].label}
                      </h3>
                      <p className="text-sm text-white/50 leading-relaxed font-medium">
                        {statusConfig[activeRequest.status].desc}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Driver Card */}
                {assignedAmbulance?.driver && activeRequest.status === 'dispatched' && (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }} 
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-neutral-900 border border-white/10 p-6 rounded-[32px] flex items-center gap-4 shadow-xl"
                  >
                    <img 
                      src={assignedAmbulance.driver.photo} 
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-rose-600/20"
                      alt="Driver"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-black text-lg tracking-tight uppercase">{assignedAmbulance.driver.name}</p>
                        <div className="flex items-center gap-1 bg-rose-600/20 px-2 py-0.5 rounded-lg">
                          <Star className="w-3 h-3 text-rose-500 fill-current" />
                          <span className="text-[10px] font-black text-rose-500">{assignedAmbulance.driver.rating}</span>
                        </div>
                      </div>
                      <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Placa: {assignedAmbulance.plate}</p>
                    </div>
                  </motion.div>
                )}

                {/* Logistics Info */}
                {route && assignedAmbulance && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-6 rounded-3xl border border-white/10 flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-blue-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Chegada em</span>
                      </div>
                      <p className="text-2xl font-black tracking-tight">{Math.round(route.duration)} min</p>
                    </div>
                    <div className="bg-white/5 p-6 rounded-3xl border border-white/10 flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-rose-500">
                        <Gauge className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Distância</span>
                      </div>
                      <p className="text-2xl font-black tracking-tight">{route.distance.toFixed(1)} km</p>
                    </div>
                  </div>
                )}

                {/* Tracking Map */}
                <div className="h-[240px] rounded-[40px] overflow-hidden border border-white/10 shadow-inner grayscale contrast-125 brightness-75">
                  <MapComponent 
                    position={[activeRequest.location.latitude, activeRequest.location.longitude]} 
                    ambulances={assignedAmbulance ? [assignedAmbulance] : []}
                    route={route}
                    interactive={false}
                  />
                </div>

                {/* Emergency Actions */}
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setShowTeleassistance(true)}
                    className="bg-white text-black p-5 rounded-3xl font-black flex flex-col items-center gap-2 shadow-xl active:scale-95 transition-all"
                  >
                    <Video className="w-6 h-6 text-rose-600" />
                    <span className="text-[10px] uppercase tracking-widest">Teleassistência</span>
                  </button>
                  <a 
                    href="tel:192"
                    className="bg-rose-600 text-white p-5 rounded-3xl font-black flex flex-col items-center gap-2 shadow-xl active:scale-95 transition-all"
                  >
                    <AlertTriangle className="w-6 h-6" />
                    <span className="text-[10px] uppercase tracking-widest">Emergência 192</span>
                  </a>
                </div>

                {(activeRequest.status === 'pending' || activeRequest.status === 'dispatched') && (
                  <button 
                    onClick={handleCancel}
                    disabled={loading}
                    className="w-full py-4 text-white/20 hover:text-rose-500 transition-colors flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.2em]"
                  >
                    <XCircle className="w-5 h-5" />
                    CANCELAR CHAMADO
                  </button>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

