import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, Mail, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

type AuthMode = 'login' | 'reset' | 'register';

export const AdminLoginPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    requestPasswordReset,
    resendVerificationEmail,
    logout,
    navigate,
  } = useRestaurant();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (authReady && isAdmin) {
    navigate('admin');
    return null;
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else if (mode === 'register') {
        await registerWithEmail(email, password);
        setInfoMsg(
          'Conta criada. Verifique o seu email através do link enviado antes de aceder ao painel.'
        );
      } else {
        await requestPasswordReset(email);
        setInfoMsg('Email de recuperação de palavra-passe enviado. Verifique a sua caixa de entrada.');
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(
          'O método Email/Palavra-passe ainda não está ativado na Consola Firebase (Authentication > Sign-in method > Email/Password). Utilize "Entrar com Google" ou ative o provedor na consola.'
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setErrorMsg('Email ou palavra-passe incorretos.');
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg('Demasiadas tentativas. Aguarde alguns instantes e tente novamente.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Falha na autenticação.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível entrar com o Google.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 space-y-6">
      <button
        type="button"
        onClick={() => navigate('home')}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-[#F5B82E]"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar ao Website
      </button>

      <div className="rounded-xl border border-white/10 bg-[#12161F] p-7 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F5B82E]">
            <Lock className="w-3.5 h-3.5" />
            <span>Gestão Lokeixon</span>
          </div>
          <h1 className="font-display text-3xl font-bold uppercase text-white">
            {mode === 'login'
              ? 'Acesso Administrativo'
              : mode === 'register'
              ? 'Registar Administrador'
              : 'Recuperar Palavra-passe'}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Área protegida para atualização do menu, preços, galerias de vídeo, horários e reservas.
          </p>
        </div>

        {/* Signed in but lacks verification or admin role */}
        {authReady && user && !isAdmin && (
          <div className="rounded-lg border border-amber-700/50 bg-amber-950/30 p-4 space-y-3 text-xs text-amber-200">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <div>
                <p className="font-semibold">Sessão iniciada como {user.email}</p>
                {!user.emailVerified ? (
                  <p className="mt-1">
                    O seu email ainda não foi verificado. Verifique a sua caixa de entrada ou
                    reenvie o email de verificação.
                  </p>
                ) : (
                  <p className="mt-1">
                    Esta conta não possui permissões de administrador. Entre com a conta autorizada
                    ou solicite acesso ao proprietário.
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {!user.emailVerified && (
                <button
                  type="button"
                  onClick={() => void resendVerificationEmail()}
                  className="px-3 py-1.5 bg-[#F5B82E] text-[#0B0D11] font-semibold rounded-md"
                >
                  Reenviar Verificação
                </button>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="px-3 py-1.5 border border-amber-600/60 text-amber-100 rounded-md"
              >
                Terminar Sessão
              </button>
            </div>
          </div>
        )}

        {/* Primary Google Auth */}
        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-md bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider hover:bg-[#B91C1C] disabled:opacity-50 transition-colors"
        >
          <ShieldCheck className="w-4 h-4" />
          Entrar com Conta Google Autorizada
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-white/10" />
          <span className="mx-3 text-[11px] uppercase tracking-widest text-slate-400">
            ou email e senha
          </span>
          <div className="flex-grow border-t border-white/10" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lokeixon.co.mz"
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] pl-10 pr-4 py-2.5 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Palavra-passe
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] pl-10 pr-4 py-2.5 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="text-xs text-red-300 bg-red-950/40 border border-red-900/60 rounded-lg p-3 leading-relaxed">
              {errorMsg}
            </p>
          )}

          {infoMsg && (
            <p className="text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-900/60 rounded-lg p-3 leading-relaxed">
              {infoMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-4 rounded-md border border-white/15 bg-[#0B0D11] text-white font-display text-xs font-bold uppercase tracking-wider hover:border-[#F5B82E] disabled:opacity-50 transition-colors"
          >
            {busy
              ? 'A processar…'
              : mode === 'login'
              ? 'Entrar com Email'
              : mode === 'register'
              ? 'Criar Conta Email'
              : 'Enviar Link de Recuperação'}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs text-slate-400">
          {mode !== 'login' ? (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="hover:text-[#F5B82E]"
            >
              Voltar ao Login
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="hover:text-[#F5B82E]"
            >
              Esqueceu a palavra-passe?
            </button>
          )}

          {mode !== 'register' && (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="hover:text-[#F5B82E]"
            >
              Registar com Email
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
