import React, { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { Plus, Trash2, Edit2, Wallet, ArrowDownCircle, Calendar, FileText, X } from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';

export default function Bancos() {
  const { 
    banks, 
    addBank, 
    updateBank, 
    deleteBank, 
    bankDeposits, 
    depositBalance, 
    deleteBankDeposit 
  } = useFinance();

  const [activeTab, setActiveTab] = useState<'contas' | 'depositos'>('contas');
  const [isAdding, setIsAdding] = useState(false);
  const [isDepositing, setIsDepositing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({ name: '', type: 'Conta Corrente', balance: '' });
  const [depositFormData, setDepositFormData] = useState({
    bankId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedBalance = Number(formData.balance.toString().replace(/\./g, '').replace(',', '.'));
    const finalBalance = isNaN(parsedBalance) ? 0 : parsedBalance;

    if (editingId) {
      updateBank(editingId, { name: formData.name, type: formData.type, balance: finalBalance });
      setEditingId(null);
    } else {
      addBank({ name: formData.name, type: formData.type, balance: finalBalance });
      setIsAdding(false);
    }
    setFormData({ name: '', type: 'Conta Corrente', balance: '' });
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(depositFormData.amount.toString().replace(/\./g, '').replace(',', '.'));
    const finalAmount = isNaN(parsedAmount) ? 0 : parsedAmount;

    if (finalAmount <= 0) {
      alert('Por favor, insira um valor maior que zero.');
      return;
    }

    if (!depositFormData.bankId) {
      alert('Por favor, selecione uma conta de destino.');
      return;
    }

    depositBalance(
      depositFormData.bankId,
      finalAmount,
      depositFormData.date,
      depositFormData.description
    );

    setIsDepositing(false);
    setDepositFormData({
      bankId: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
  };

  const handleEdit = (bank: any) => {
    setFormData({ name: bank.name, type: bank.type, balance: bank.balance.toString() });
    setEditingId(bank.id);
    setIsAdding(false);
    setIsDepositing(false);
  };

  const handleQuickDeposit = (bankId: string) => {
    setDepositFormData({
      bankId,
      amount: '',
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
    setIsDepositing(true);
    setIsAdding(false);
    setEditingId(null);
    setActiveTab('contas');
  };

  const totalBalance = banks.reduce((acc, bank) => acc + bank.balance, 0);

  // Animation variants
  const pageVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
  };

  const listVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={pageVariants}
      className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8"
    >
      {/* Header card with total balance */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100">Bancos</h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">Gerencie suas contas, saldos e depósitos</p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-sm text-slate-400">Saldo Geral de Contas</p>
          <p className="text-xl md:text-2xl font-bold text-teal-400">
            <AnimatedCounter value={totalBalance} />
          </p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-700/50 pb-px">
        <button
          onClick={() => setActiveTab('contas')}
          className={`pb-4 px-6 font-semibold text-sm transition-colors border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'contas'
              ? 'border-teal-400 text-teal-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wallet size={16} />
          Minhas Contas
        </button>
        <button
          onClick={() => setActiveTab('depositos')}
          className={`pb-4 px-6 font-semibold text-sm transition-colors border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'depositos'
              ? 'border-teal-400 text-teal-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText size={16} />
          Relatório de Depósitos
          {bankDeposits && bankDeposits.length > 0 && (
            <span className="bg-teal-500/10 text-teal-400 text-xs px-2 py-0.5 rounded-full font-bold">
              {bankDeposits.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'contas' ? (
        <div className="space-y-6">
          {/* Action buttons bar */}
          {!isAdding && !editingId && !isDepositing && (
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => setIsAdding(true)} 
                className="flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold px-4 py-2.5 rounded-xl transition-colors shadow-lg shadow-teal-500/10"
              >
                <Plus size={18} strokeWidth={2.5} /> Nova Conta
              </button>
              {banks.length > 0 && (
                <button 
                  onClick={() => setIsDepositing(true)} 
                  className="flex items-center gap-2 bg-[#20263a] hover:bg-slate-700 text-teal-400 font-bold px-4 py-2.5 rounded-xl transition-colors border border-slate-700/50"
                >
                  <ArrowDownCircle size={18} /> Depositar Saldo
                </button>
              )}
            </div>
          )}

          {/* Form for adding/editing banks */}
          {(isAdding || editingId) && (
            <form onSubmit={handleSubmit} className="bg-[#20263a] p-6 rounded-2xl border border-slate-700/50 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-700/30">
                <h3 className="text-xl font-bold text-slate-100">{editingId ? 'Editar Conta' : 'Nova Conta'}</h3>
                <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="text-slate-400 hover:text-slate-200"><X size={20} /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Instituição</label>
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" placeholder="Ex: Nubank, Itaú" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Tipo</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400">
                    <option>Conta Corrente</option>
                    <option>Conta Poupança</option>
                    <option>Carteira</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Saldo Atual</label>
                  <input required type="text" inputMode="decimal" value={formData.balance} onChange={e => {
                    const val = e.target.value.replace(/[^0-9.,\-]/g, '');
                    setFormData({...formData, balance: val})
                  }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" placeholder="0,00" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg transition-colors">{editingId ? 'Salvar' : 'Adicionar'}</button>
              </div>
            </form>
          )}

          {/* Form for manual deposit */}
          {isDepositing && (
            <form onSubmit={handleDepositSubmit} className="bg-[#20263a] p-6 rounded-2xl border border-slate-700/50 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-700/30">
                <h3 className="text-xl font-bold text-slate-100">Depositar Saldo</h3>
                <button type="button" onClick={() => setIsDepositing(false)} className="text-slate-400 hover:text-slate-200"><X size={20} /></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Conta de Destino</label>
                  <select
                    required
                    value={depositFormData.bankId}
                    onChange={e => setDepositFormData({...depositFormData, bankId: e.target.value})}
                    className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400"
                  >
                    <option value="" disabled>Selecione uma conta</option>
                    {banks.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.type})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Valor do Depósito</label>
                  <input
                    required
                    type="text"
                    inputMode="decimal"
                    value={depositFormData.amount}
                    onChange={e => {
                      const val = e.target.value.replace(/[^0-9.,\-]/g, '');
                      setDepositFormData({...depositFormData, amount: val})
                    }}
                    className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400"
                    placeholder="0,00"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Data</label>
                  <input
                    required
                    type="date"
                    value={depositFormData.date}
                    onChange={e => setDepositFormData({...depositFormData, date: e.target.value})}
                    className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Descrição (Opcional)</label>
                  <input
                    value={depositFormData.description}
                    onChange={e => setDepositFormData({...depositFormData, description: e.target.value})}
                    className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400"
                    placeholder="Ex: Reforço de Caixa, Entrada direta"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDepositing(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg transition-colors"
                >
                  Confirmar Depósito
                </button>
              </div>
            </form>
          )}

          {/* Grid list of bank accounts */}
          <motion.div 
            variants={listVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {banks.map(bank => (
              <motion.div 
                key={bank.id} 
                variants={cardVariants}
                className="bg-[#20263a] p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col justify-between hover:border-slate-600/50 transition-all duration-200 group"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-slate-800 rounded-xl text-teal-400 group-hover:bg-slate-750 transition-colors">
                      <Wallet size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-100">{bank.name}</h3>
                      <p className="text-xs text-slate-400">{bank.type}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(bank)} className="p-1.5 text-slate-500 hover:text-teal-400 rounded-lg hover:bg-slate-800/50 transition-colors" title="Editar conta"><Edit2 size={15} /></button>
                    <button onClick={() => {
                      if (confirm(`Excluir a conta "${bank.name}"? Isso não apagará as transações associadas, mas removerá o saldo.`)) {
                        deleteBank(bank.id);
                      }
                    }} className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800/50 transition-colors" title="Excluir conta"><Trash2 size={15} /></button>
                  </div>
                </div>

                <div className="mt-6 flex justify-between items-end">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Saldo atual</p>
                    <p className={`text-2xl font-bold mt-1 ${bank.balance >= 0 ? 'text-slate-100' : 'text-red-400'}`}>
                      <AnimatedCounter value={bank.balance} />
                    </p>
                  </div>
                  <button 
                    onClick={() => handleQuickDeposit(bank.id)}
                    className="flex items-center gap-1.5 bg-teal-500/10 hover:bg-teal-500 text-teal-400 hover:text-slate-950 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                    title="Fazer um depósito direto nesta conta"
                  >
                    <ArrowDownCircle size={14} /> Depositar
                  </button>
                </div>
              </motion.div>
            ))}
            
            {banks.length === 0 && !isAdding && (
              <div className="col-span-full py-16 bg-[#20263a] border border-dashed border-slate-700 rounded-2xl text-center text-slate-500">
                <Wallet size={48} className="mx-auto mb-4 opacity-50 text-slate-400" />
                <h4 className="text-lg font-semibold text-slate-300">Nenhuma conta cadastrada</h4>
                <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">Adicione uma conta bancária ou carteira para gerenciar seus saldos de forma organizada.</p>
                <button onClick={() => setIsAdding(true)} className="mt-4 inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold px-4 py-2 rounded-xl text-sm transition-colors">
                  <Plus size={16} strokeWidth={2.5} /> Adicionar primeira conta
                </button>
              </div>
            )}
          </motion.div>
        </div>
      ) : (
        /* Deposits Report section */
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#1e2335]/50 p-4 rounded-xl border border-slate-700/40">
            <div>
              <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <FileText size={18} className="text-teal-400" />
                Histórico de Depósitos Manuais
              </h3>
              <p className="text-xs md:text-sm text-slate-400 mt-0.5">Estes valores foram adicionados diretamente ao saldo bancário, sem impactar o dashboard geral ou o DRE do sistema.</p>
            </div>
            {banks.length > 0 && (
              <button 
                onClick={() => { setIsDepositing(true); setActiveTab('contas'); }}
                className="flex items-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-lg shadow-teal-500/10"
              >
                <ArrowDownCircle size={15} /> Realizar Novo Depósito
              </button>
            )}
          </div>

          {/* Desktop Table view */}
          {bankDeposits && bankDeposits.length > 0 ? (
            <>
              <div className="hidden md:block bg-[#20263a] rounded-2xl border border-slate-700/50 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-700/50 bg-[#181d2f]/50 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        <th className="py-4 px-6">Data</th>
                        <th className="py-4 px-6">Conta de Destino</th>
                        <th className="py-4 px-6">Descrição</th>
                        <th className="py-4 px-6 text-right">Valor</th>
                        <th className="py-4 px-6 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30 text-sm text-slate-300">
                      {bankDeposits.map(deposit => (
                        <tr key={deposit.id} className="hover:bg-[#181d2f]/20 transition-colors">
                          <td className="py-4 px-6 whitespace-nowrap flex items-center gap-2">
                            <Calendar size={14} className="text-slate-500" />
                            {new Date(deposit.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                          </td>
                          <td className="py-4 px-6 font-medium text-slate-100">
                            {deposit.bankName}
                          </td>
                          <td className="py-4 px-6 text-slate-400 max-w-xs truncate" title={deposit.description}>
                            {deposit.description}
                          </td>
                          <td className="py-4 px-6 text-right font-bold text-teal-400 whitespace-nowrap">
                            + {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(deposit.amount)}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <button
                              onClick={() => {
                                if (confirm('Tem certeza que deseja excluir este depósito? O saldo correspondente será deduzido da conta.')) {
                                  deleteBankDeposit(deposit.id);
                                }
                              }}
                              className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800/50 transition-colors"
                              title="Excluir depósito (estorna saldo)"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card list view */}
              <div className="block md:hidden space-y-4">
                {bankDeposits.map(deposit => (
                  <div key={deposit.id} className="bg-[#20263a] p-5 rounded-2xl border border-slate-700/50 flex flex-col justify-between gap-3 shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar size={12} />
                          <span>{new Date(deposit.date + 'T00:00:00').toLocaleDateString('pt-BR')}</span>
                        </div>
                        <p className="font-semibold text-slate-100 mt-1">{deposit.bankName}</p>
                        {deposit.description && (
                          <p className="text-xs text-slate-400 mt-1.5 bg-[#181d2f] px-2.5 py-1.5 rounded-lg border border-slate-700/30 inline-block">
                            {deposit.description}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          if (confirm('Tem certeza que deseja excluir este depósito? O saldo correspondente será deduzido da conta.')) {
                            deleteBankDeposit(deposit.id);
                          }
                        }}
                        className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg bg-slate-800/50 transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-700/30 pt-3 mt-1 text-xs">
                      <span className="text-slate-400">Valor depositado:</span>
                      <span className="font-bold text-teal-400 text-base">
                        + {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(deposit.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="py-16 bg-[#20263a] border border-dashed border-slate-700 rounded-2xl text-center text-slate-500">
              <FileText size={48} className="mx-auto mb-4 opacity-50 text-slate-400" />
              <h4 className="text-lg font-semibold text-slate-300">Nenhum depósito manual encontrado</h4>
              <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">Você ainda não realizou depósitos manuais diretamente nas contas por esta seção.</p>
              {banks.length > 0 && (
                <button onClick={() => { setIsDepositing(true); setActiveTab('contas'); }} className="mt-4 inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold px-4 py-2 rounded-xl text-sm transition-colors">
                  <ArrowDownCircle size={16} /> Fazer primeiro depósito
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
