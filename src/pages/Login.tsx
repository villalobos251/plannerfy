import React, { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { supabase } from '../lib/supabase';
import { Lock, Mail, AlertCircle, CheckCircle2, ArrowLeft, Key } from 'lucide-react';

export default function Login() {
  const { login, register, settings, updateSettings } = useFinance();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [view, setView] = useState<'login' | 'recovery' | 'register'>('login');
  
  // Recovery State
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [recoverySuccess, setRecoverySuccess] = useState(false);

  // Register State
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccessMsg, setRegisterSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'E-mail ou senha inválidos.');
      setPassword('');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');
    setRegisterSuccessMsg('');

    if (registerPassword !== registerConfirmPassword) {
      setRegisterError('As senhas não coincidem.');
      return;
    }
    if (registerPassword.length < 6) {
      setRegisterError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    try {
      const res = await register(registerEmail, registerPassword, registerName);
      if (res) {
        setRegisterSuccessMsg(res);
        setRegisterEmail('');
        setRegisterPassword('');
        setRegisterConfirmPassword('');
        setRegisterName('');
      }
    } catch (err: any) {
      setRegisterError(err.message || 'Erro ao registrar.');
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError('');
    
    const { error } = await supabase.auth.resetPasswordForEmail(recoveryEmail, {
      redirectTo: window.location.origin,
    });
    
    if (error) {
      setRecoveryError(error.message);
      return;
    }

    setRecoverySuccess(true);
    setRecoveryEmail('');
    
    setTimeout(() => {
      setRecoverySuccess(false);
      setView('login');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-[#181d2f] text-slate-200 flex flex-col items-center justify-center p-4 selection:bg-teal-500/30">
      <div className="w-full max-w-md bg-[#1f263c] rounded-2xl shadow-2xl overflow-hidden border border-slate-700/50">
        
        {view === 'login' ? (
          <>
            <div className="p-8 pb-6 flex flex-col items-center">
              <div className="w-16 h-16 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 mb-4 transform -rotate-3 hover:rotate-0 transition-transform">
                <span className="text-white text-4xl font-bold font-sans">$</span>
              </div>
              <h1 className="text-3xl font-bold text-slate-100 font-sans tracking-tight">Plannerfy</h1>
              <p className="text-slate-400 mt-2 text-sm text-center">Bem-vindo de volta! Acesse sua conta.</p>
            </div>

            <div className="p-8 pt-2">
              {error && (
                <div className="mb-6 bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 flex items-center gap-3 text-sm animate-pulse-once">
                  <AlertCircle size={20} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2" htmlFor="email">
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                      }}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-slate-100 placeholder-slate-600 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50 transition-all font-sans"
                      placeholder="seu@email.com"
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-400" htmlFor="password">
                      Senha
                    </label>
                    <button 
                      type="button" 
                      onClick={() => {
                        setView('recovery');
                        setError('');
                      }}
                      className="text-xs text-teal-400 hover:text-teal-300 font-medium transition-colors"
                    >
                      Esqueci minha senha
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-slate-100 placeholder-slate-600 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50 transition-all font-mono"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold py-3.5 px-4 rounded-xl transition-colors shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 mt-2"
                >
                  Entrar
                </button>

                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('plannerfy_is_authenticated', 'true');
                    localStorage.setItem('plannerfy_current_user_id', 'guest_user');
                    window.location.reload();
                  }}
                  className="w-full bg-[#20263a] hover:bg-slate-700/50 text-teal-400 font-bold py-3.5 px-4 rounded-xl transition-colors border border-slate-700/50 flex items-center justify-center gap-2 mt-2"
                >
                  Acessar Offline (Modo Local)
                </button>
              </form>
              
              <div className="mt-8 text-center">
                <p className="text-sm text-slate-400">
                  Não tem uma conta?{' '}
                  <button 
                    onClick={() => {
                      setView('register');
                      setError('');
                    }}
                    className="text-teal-400 font-bold hover:text-teal-300 transition-colors"
                  >
                    Criar cadastro
                  </button>
                </p>
              </div>
            </div>
          </>
        ) : view === 'recovery' ? (
          <>
            <div className="p-8 pb-6 flex flex-col items-center relative">
              <button 
                onClick={() => setView('login')}
                className="absolute left-6 top-8 text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <ArrowLeft size={18} /> Voltar
              </button>
              
              <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center border border-slate-700/50 mb-4 mt-8">
                <Key className="text-teal-400" size={32} />
              </div>
              <h1 className="text-2xl font-bold text-slate-100 font-sans tracking-tight">Recuperar Senha</h1>
              <p className="text-slate-400 mt-2 text-sm text-center">Informe seu e-mail para definir uma nova senha.</p>
            </div>

            <div className="p-8 pt-2">
              {recoveryError && (
                <div className="mb-6 bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 flex items-center gap-3 text-sm">
                  <AlertCircle size={20} className="shrink-0" />
                  <span>{recoveryError}</span>
                </div>
              )}
              
              {recoverySuccess && (
                <div className="mb-6 bg-teal-500/10 text-teal-400 p-4 rounded-xl border border-teal-500/20 flex items-center gap-3 text-sm">
                  <CheckCircle2 size={20} className="shrink-0" />
                  <span>E-mail de recuperação enviado! Verifique sua caixa de entrada.</span>
                </div>
              )}

              <form onSubmit={handleRecoverySubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    E-mail cadastrado
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      type="email"
                      required
                      value={recoveryEmail}
                      onChange={(e) => {
                        setRecoveryEmail(e.target.value);
                        setRecoveryError('');
                      }}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-slate-100 placeholder-slate-600 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50 transition-all font-sans"
                      placeholder="seu@email.com"
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={recoverySuccess}
                  className="w-full bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold py-3.5 px-4 rounded-xl transition-colors shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  Enviar E-mail de Recuperação
                </button>
              </form>
            </div>
          </>
        ) : (
          <>
            <div className="p-8 pb-6 flex flex-col items-center relative">
              <button 
                onClick={() => setView('login')}
                className="absolute left-6 top-8 text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <ArrowLeft size={18} /> Voltar
              </button>
              
              <div className="w-16 h-16 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 mb-4 mt-8 transform -rotate-3 hover:rotate-0 transition-transform">
                <span className="text-white text-4xl font-bold font-sans">$</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-100 font-sans tracking-tight">Criar Conta</h1>
              <p className="text-slate-400 mt-2 text-sm text-center">Preencha os dados abaixo para começar.</p>
            </div>

            <div className="p-8 pt-2">
              {registerError && (
                <div className="mb-6 bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 flex items-center gap-3 text-sm">
                  <AlertCircle size={20} className="shrink-0" />
                  <span>{registerError}</span>
                </div>
              )}
              
              {registerSuccessMsg && (
                <div className="mb-6 bg-teal-500/10 text-teal-400 p-4 rounded-xl border border-teal-500/20 flex items-center gap-3 text-sm">
                  <CheckCircle2 size={20} className="shrink-0" />
                  <span>{registerSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    Nome Completo
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={registerName}
                      onChange={(e) => {
                        setRegisterName(e.target.value);
                        setRegisterError('');
                      }}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-xl py-3 px-4 text-slate-100 placeholder-slate-600 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50 transition-all font-sans"
                      placeholder="Seu nome"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      type="email"
                      required
                      value={registerEmail}
                      onChange={(e) => {
                        setRegisterEmail(e.target.value);
                        setRegisterError('');
                      }}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-slate-100 placeholder-slate-600 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50 transition-all font-sans"
                      placeholder="seu@email.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    Senha
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      type="password"
                      required
                      value={registerPassword}
                      onChange={(e) => {
                        setRegisterPassword(e.target.value);
                        setRegisterError('');
                      }}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-slate-100 placeholder-slate-600 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50 transition-all font-mono"
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    Confirmar Senha
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                      type="password"
                      required
                      value={registerConfirmPassword}
                      onChange={(e) => {
                        setRegisterConfirmPassword(e.target.value);
                        setRegisterError('');
                      }}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-xl py-3 pl-12 pr-4 text-slate-100 placeholder-slate-600 outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400/50 transition-all font-mono"
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold py-3.5 px-4 rounded-xl transition-colors shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 mt-2"
                >
                  Criar Conta
                </button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-sm text-slate-400">
                  Já tem uma conta?{' '}
                  <button 
                    onClick={() => {
                      setView('login');
                      setRegisterError('');
                    }}
                    className="text-teal-400 font-bold hover:text-teal-300 transition-colors"
                  >
                    Faça login
                  </button>
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
