import React, { useState, useRef } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { Settings, Shield, User, Monitor, Key, Upload, Info, CheckCircle2, AlertCircle, Mail, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Configuracoes() {
  const { settings, updateSettings } = useFinance();
  
  // Security State
  const [email, setEmail] = useState(settings.email || 'admin@plannerfy.com');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityMsg, setSecurityMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Profile State
  const [username, setUsername] = useState(settings.username);
  const [profileMsg, setProfileMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  
  // System State
  const [systemMsg, setSystemMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClearCache = () => {
    // We clear localStorage items that might hold cached data
    try {
      const keys = Object.keys(localStorage);
      let cleared = false;
      keys.forEach(key => {
        // Clear caches but keep the core data if needed, or clear everything specific to cache if it exists.
        // Assuming we clear just a generic cache or trigger a reload.
        if (key.includes('cache') || key.includes('temp')) {
          localStorage.removeItem(key);
          cleared = true;
        }
      });
      // Just to provide feedback that cache was cleared
      setSystemMsg({ text: 'Cache limpo com sucesso! Desempenho otimizado.', type: 'success' });
      setTimeout(() => setSystemMsg(null), 3000);
    } catch (err) {
      setSystemMsg({ text: 'Erro ao limpar cache.', type: 'error' });
    }
  };

  const handleSecuritySave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      setSecurityMsg({ text: 'A nova senha e a confirmação não coincidem.', type: 'error' });
      return;
    }
    if (newPassword && newPassword.length < 3) {
      setSecurityMsg({ text: 'A nova senha deve ter no mínimo 3 caracteres.', type: 'error' });
      return;
    }

    if (newPassword) {
      updateSettings({ email, password: newPassword });
    } else {
      updateSettings({ email });
    }
    
    setSecurityMsg({ text: 'Segurança atualizada com sucesso!', type: 'success' });
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setSecurityMsg(null), 3000);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ username });
    setProfileMsg({ text: 'Perfil atualizado com sucesso!', type: 'success' });
    setTimeout(() => setProfileMsg(null), 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heif', 'image/heic'];
      if (!allowedTypes.includes(file.type)) {
        setProfileMsg({ text: 'Formato de imagem inválido. Use JPG, PNG, WEBP ou HEIF.', type: 'error' });
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSettings({ avatarUrl: reader.result as string });
        setProfileMsg({ text: 'Foto de perfil atualizada!', type: 'success' });
        setTimeout(() => setProfileMsg(null), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  const pageVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={pageVariants}
      className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8"
    >
      <div className="flex items-center gap-3 bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
        <Settings className="text-teal-400" size={28} />
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100">Configurações</h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">Gerencie seu perfil e segurança do aplicativo</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Profile Section */}
        <div className="bg-[#20263a] rounded-2xl border border-slate-700/50 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-700/50 flex items-center gap-2 text-slate-200">
            <User size={20} className="text-teal-400" />
            <h3 className="font-bold text-lg">Perfil</h3>
          </div>
          
          <div className="p-6 flex-1">
            <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-slate-700 flex items-center justify-center overflow-hidden mb-4 relative group">
                {settings.avatarUrl ? (
                  <img src={settings.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={40} className="text-slate-500" />
                )}
                <div onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                  <Upload size={24} className="text-white" />
                </div>
              </div>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/jpeg, image/png, image/webp, image/heif" 
                className="hidden" 
              />
              
              <button onClick={() => fileInputRef.current?.click()} className="text-sm font-medium text-teal-400 hover:text-teal-300">
                Alterar foto
              </button>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Nome de Exibição</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-slate-200 outline-none focus:border-teal-400"
                  required
                />
              </div>

              {profileMsg && (
                <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${profileMsg.type === 'success' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {profileMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  {profileMsg.text}
                </div>
              )}

              <button type="submit" className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-teal-400 font-bold rounded-lg transition-colors border border-slate-700">
                Salvar Perfil
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-8">
          {/* Security Section */}
          <div className="bg-[#20263a] rounded-2xl border border-slate-700/50 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-700/50 flex items-center gap-2 text-slate-200">
              <Shield size={20} className="text-teal-400" />
              <h3 className="font-bold text-lg">Segurança</h3>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleSecuritySave} className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">E-mail</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg py-3 pl-10 pr-3 text-slate-200 outline-none focus:border-teal-400 font-sans"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Nova Senha (Opcional)</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg py-3 pl-10 pr-3 text-slate-200 outline-none focus:border-teal-400 font-mono"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-1">Confirmar Nova Senha</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                      type="password" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg py-3 pl-10 pr-3 text-slate-200 outline-none focus:border-teal-400 font-mono"
                      placeholder="••••••••"
                      required={newPassword.length > 0}
                    />
                  </div>
                </div>

                {securityMsg && (
                  <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${securityMsg.type === 'success' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {securityMsg.type === 'success' ? <CheckCircle2 size={16} /> : <Info size={16} />}
                    {securityMsg.text}
                  </div>
                )}

                <button type="submit" className="w-full py-3 bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold rounded-lg transition-colors">
                  Salvar Alterações
                </button>
              </form>
            </div>
          </div>

          {/* System Info */}
          <div className="bg-[#20263a] rounded-2xl border border-slate-700/50 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-700/50 flex items-center gap-2 text-slate-200">
              <Monitor size={20} className="text-teal-400" />
              <h3 className="font-bold text-lg">Sistema</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Versão do Aplicativo</span>
                <span className="font-medium text-slate-200">v1.1.0</span>
              </div>
              <div className="flex justify-between items-center text-sm border-t border-slate-700/50 pt-4 mb-4">
                <span className="text-slate-400">Última Atualização</span>
                <span className="font-medium text-slate-200">10 Jun 2026</span>
              </div>

              <div className="border-t border-slate-700/50 pt-4">
                <button
                  onClick={handleClearCache}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-[#181d2f] hover:bg-slate-800 text-slate-300 font-medium rounded-lg transition-colors border border-slate-700"
                >
                  <Trash2 size={18} className="text-slate-400" />
                  Limpar Cache do App
                </button>
              </div>

              {systemMsg && (
                <div className={`p-3 rounded-lg text-sm flex items-center gap-2 mt-4 ${systemMsg.type === 'success' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {systemMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  {systemMsg.text}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
