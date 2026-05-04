import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Smartphone, Globe, LogIn, AlertCircle, Mail, Lock, UserPlus, KeyRound, Chrome } from 'lucide-react';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail, 
  GoogleAuthProvider, 
  signInWithPopup,
  getRedirectResult
} from 'firebase/auth';

type AuthMode = 'login' | 'register' | 'forgot_password';

export const Login: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  React.useEffect(() => {
    setLoading(true);
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          // Successfully logged in via redirect. App.tsx onAuthStateChanged will handle the rest.
        }
        setLoading(false);
      })
      .catch((error) => {
        handleError(error);
        setLoading(false);
      });
  }, []);

  const handleError = (error: any) => {
    console.error('Auth error:', error);
    if (!navigator.onLine) {
      setErrorMsg('Sem conexão de rede. Ligue para 192 em caso de emergência.');
      return;
    }
    const code = error.code || 'unknown';
    const msg = error.message || '';
    
    if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      setErrorMsg('Credenciais inválidas. Verifique seu e-mail e senha.');
    } else if (code === 'auth/email-already-in-use') {
      setErrorMsg('Este e-mail já está em uso.');
    } else if (code === 'auth/weak-password') {
      setErrorMsg('A senha deve ter pelo menos 6 caracteres.');
    } else if (code === 'auth/invalid-email') {
      setErrorMsg('Endereço de e-mail inválido.');
    } else if (code === 'auth/unauthorized-domain') {
      setErrorMsg('Domínio não autorizado. Adicione a URL do Vercel no Console do Firebase.');
    } else if (code === 'auth/operation-not-supported-in-this-environment') {
      setErrorMsg('Google Login não suportado neste ambiente (WebView/Mobile). Tente E-mail/Senha.');
    } else {
      setErrorMsg(`Erro: ${code} - ${msg}`);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else if (mode === 'register') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else if (mode === 'forgot_password') {
        await sendPasswordResetEmail(auth, email);
        setSuccessMsg('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
        setMode('login');
      }
    } catch (error: any) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      // Usando Popup em vez de Redirect para evitar loops de carregamento
      await signInWithPopup(auth, provider);
      console.log("Login com Google bem sucedido");
    } catch (error: any) {
      console.error('Google Auth error:', error);
      // Se o popup for bloqueado, tentamos o redirect como fallback
      if (error.code === 'auth/popup-blocked') {
        const provider = new GoogleAuthProvider();
        await signInWithRedirect(auth, provider);
      } else {
        handleError(error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 font-sans overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[40%] bg-rose-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

      <header className="w-full flex justify-center mb-8 relative z-10">
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 bg-rose-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-rose-600/40 transform -rotate-6">
            <Shield className="w-10 h-10 text-white fill-current" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white">SAMU DIGITAL</h1>
          <p className="text-xs uppercase tracking-[0.4em] text-rose-500 font-bold">Vale do São Francisco</p>
        </div>
      </header>

      <div className="w-full max-w-sm space-y-6 relative z-10">
        {errorMsg && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-500/10 border border-rose-500/50 rounded-xl p-3 flex items-center gap-3 text-rose-500">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-xs font-medium">{errorMsg}</p>
          </motion.div>
        )}
        
        {successMsg && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-500/10 border border-emerald-500/50 rounded-xl p-3 flex items-center gap-3 text-emerald-500">
            <Shield className="w-5 h-5 shrink-0" />
            <p className="text-xs font-medium">{successMsg}</p>
          </motion.div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
              <input
                type="email"
                placeholder="Seu E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
              />
            </div>

            {mode !== 'forgot_password' && (
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="password"
                  placeholder="Sua Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-white/40 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
                />
              </div>
            )}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-2xl py-4 font-black tracking-wide shadow-xl shadow-rose-900/40 active:scale-[0.98] transition-all flex justify-center items-center gap-2 uppercase"
          >
            {loading ? 'Aguarde...' : (
              <>
                {mode === 'login' && <LogIn className="w-5 h-5" />}
                {mode === 'register' && <UserPlus className="w-5 h-5" />}
                {mode === 'forgot_password' && <KeyRound className="w-5 h-5" />}
                {mode === 'login' ? 'Entrar' : mode === 'register' ? 'Criar Conta' : 'Recuperar Senha'}
              </>
            )}
          </button>
        </form>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-white/10"></div>
          <span className="flex-shrink-0 mx-4 text-white/30 text-xs font-bold uppercase tracking-widest">OU</span>
          <div className="flex-grow border-t border-white/10"></div>
        </div>

        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full bg-white text-black hover:bg-neutral-200 disabled:opacity-50 rounded-2xl py-4 font-black tracking-wide shadow-xl active:scale-[0.98] transition-all flex justify-center items-center gap-3 uppercase"
        >
          <Chrome className="w-5 h-5" />
          Continuar com Google
        </button>

        <div className="pt-4 flex flex-col gap-3 text-center">
          {mode === 'login' ? (
            <>
              <button onClick={() => {setMode('forgot_password'); setErrorMsg(''); setSuccessMsg('');}} type="button" className="text-white/60 hover:text-white text-sm font-medium transition-colors">
                Esqueceu a senha?
              </button>
              <button onClick={() => {setMode('register'); setErrorMsg(''); setSuccessMsg('');}} type="button" className="text-rose-500 hover:text-rose-400 text-sm font-bold transition-colors">
                Não tem uma conta? Cadastre-se
              </button>
            </>
          ) : (
            <button onClick={() => {setMode('login'); setErrorMsg(''); setSuccessMsg('');}} type="button" className="text-white/60 hover:text-white text-sm font-medium transition-colors">
              Voltar para o Login
            </button>
          )}
        </div>
      </div>

      <footer className="absolute bottom-8 w-full text-center opacity-30 text-[10px] text-white font-mono uppercase tracking-widest pointer-events-none">
        &copy; 2026 SAMU Vale do São Francisco
      </footer>
    </div>
  );
};
