import React, { useState } from 'react';
import { useFinance, Goal } from '../contexts/FinanceContext';
import { Plus, Target, Trash2, Edit2, TrendingUp, History } from 'lucide-react';
import { motion } from 'motion/react';

export default function Metas() {
  const { goals, banks, addGoal, updateGoal, deleteGoal, addTransaction } = useFinance();
  const [activeTab, setActiveTab] = useState<'metas' | 'extrato'>('metas');
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', targetAmount: '', currentAmount: '', deadline: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingFundsId, setAddingFundsId] = useState<string | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [fundBankId, setFundBankId] = useState('');

  React.useEffect(() => {
    if (addingFundsId && !fundBankId && banks.length > 0) {
      setFundBankId(banks[0].id);
    }
  }, [addingFundsId, banks, fundBankId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = Number(formData.targetAmount.toString().replace(/\./g, '').replace(',', '.'));
    const parsedCurrent = Number(formData.currentAmount.toString().replace(/\./g, '').replace(',', '.'));
    
    const finalTarget = isNaN(parsedTarget) ? 0 : parsedTarget;
    const finalCurrent = isNaN(parsedCurrent) ? 0 : parsedCurrent;

    if (editingId) {
      updateGoal(editingId, { 
        name: formData.name, 
        targetAmount: finalTarget, 
        currentAmount: finalCurrent,
        deadline: formData.deadline 
      });
      setEditingId(null);
    } else {
      addGoal({ 
        name: formData.name, 
        targetAmount: finalTarget, 
        currentAmount: finalCurrent,
        deadline: formData.deadline,
        history: finalCurrent > 0 ? [{ id: Date.now().toString(), amount: finalCurrent, date: new Date().toISOString(), description: 'Aporte Inicial' }] : []
      });
      setIsAdding(false);
    }
    setFormData({ name: '', targetAmount: '', currentAmount: '', deadline: '' });
  };

  const handleAddFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingFundsId) return;

    const parsedFund = Number(fundAmount.toString().replace(/\./g, '').replace(',', '.'));
    const finalFund = isNaN(parsedFund) ? 0 : parsedFund;

    if (finalFund > 0) {
      const goal = goals.find(g => g.id === addingFundsId);
      if (goal) {
        const newHistory = [...(goal.history || []), { 
          id: Date.now().toString(), 
          amount: finalFund, 
          date: new Date().toISOString(), 
          description: 'Aporte' 
        }];
        if (fundBankId) {
          addTransaction({
            type: 'expense',
            description: `Aporte na Meta: ${goal.name}`,
            amount: finalFund,
            date: new Date().toISOString().split('T')[0],
            bankId: fundBankId,
            categoryId: 'metas',
            status: 'paid'
          });
        }
        updateGoal(goal.id, { 
          currentAmount: goal.currentAmount + finalFund,
          history: newHistory
        });
      }
    }
    setAddingFundsId(null);
    setFundAmount('');
    setFundBankId('');
  };

  const allHistoryEntries = goals.flatMap(g => (g.history || []).map(h => ({ ...h, goalName: g.name }))).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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
      <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100">Metas</h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">Acompanhe seus objetivos financeiros</p>
        </div>
        <div className="flex bg-[#181d2f] p-1 rounded-xl border border-slate-700/50">
          <button 
            onClick={() => setActiveTab('metas')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'metas' ? 'bg-teal-500 text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Target size={16} /> Minhas Metas
          </button>
          <button 
            onClick={() => setActiveTab('extrato')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'extrato' ? 'bg-teal-500 text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <History size={16} /> Extrato
          </button>
        </div>
      </div>

      {activeTab === 'metas' && (
        <>
          {(isAdding || editingId) ? (
            <form onSubmit={handleSubmit} className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Título da Meta</label>
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Data Limite</label>
                  <input type="date" required value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Objetivo (R$)</label>
                  <input required type="text" inputMode="decimal" value={formData.targetAmount} onChange={e => {
                    const val = e.target.value.replace(/[^0-9.,]/g, '');
                    setFormData({...formData, targetAmount: val})
                  }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Valor Atual (R$)</label>
                  <input type="text" inputMode="decimal" value={formData.currentAmount} onChange={e => {
                    const val = e.target.value.replace(/[^0-9.,]/g, '');
                    setFormData({...formData, currentAmount: val})
                  }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg">{editingId ? 'Salvar' : 'Criar Meta'}</button>
              </div>
            </form>
          ) : (
            <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 text-teal-400 hover:text-teal-300 font-medium">
              <Plus size={20} /> Nova Meta
            </button>
          )}

          {addingFundsId && (
            <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4">
              <form onSubmit={handleAddFunds} className="bg-[#20263a] rounded-2xl w-full max-w-md border border-slate-700/50 overflow-hidden shadow-2xl">
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-100 mb-4 flex items-center gap-2">
                    <TrendingUp className="text-teal-400" /> 
                    Adicionar Aporte
                  </h3>
                  <p className="text-slate-400 mb-6 text-sm">Adicione um novo valor a sua meta. Ele será registrado no extrato.</p>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Valor do Aporte (R$)</label>
                    <input autoFocus required type="text" inputMode="decimal" value={fundAmount} onChange={e => {
                      const val = e.target.value.replace(/[^0-9.,]/g, '');
                      setFundAmount(val)
                    }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-2xl text-slate-100 outline-none focus:border-teal-400" placeholder="0,00" />
                  </div>
                </div>
                <div className="bg-[#181d2f] p-4 flex justify-end gap-3 border-t border-slate-700/50">
                  <button type="button" onClick={() => { setAddingFundsId(null); setFundAmount(''); setFundBankId(''); }} className="px-4 py-2 text-slate-400 hover:text-slate-200 font-medium">Cancelar</button>
                  <button type="submit" className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg shadow-lg">Confirmar Aporte</button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map(goal => {
              const percent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              return (
                <div key={goal.id} className="bg-[#20263a] p-6 rounded-2xl border border-slate-700/50 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-teal-500/10 text-teal-400 rounded-lg">
                        <Target size={24} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-100">{goal.name}</h3>
                        <p className="text-sm text-slate-400">Até {new Date(goal.deadline).toLocaleDateString('pt-BR')}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setAddingFundsId(goal.id)} className="text-teal-400 hover:text-teal-300" title="Adicionar Aporte"><TrendingUp size={18} /></button>
                      <button onClick={() => { setFormData({ name: goal.name, targetAmount: goal.targetAmount.toString(), currentAmount: goal.currentAmount.toString(), deadline: goal.deadline }); setEditingId(goal.id); }} className="text-slate-500 hover:text-teal-400"><Edit2 size={16} /></button>
                      <button onClick={() => deleteGoal(goal.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">Progresso</span>
                      <span className="text-teal-400 font-bold">{percent}%</span>
                    </div>
                    <div className="w-full bg-[#181d2f] rounded-full h-2.5">
                      <div className="bg-teal-500 h-2.5 rounded-full" style={{ width: `${percent}%` }}></div>
                    </div>
                    <div className="flex justify-between text-sm mt-2 font-medium">
                      <span className="text-slate-300">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.currentAmount)}</span>
                      <span className="text-slate-500">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.targetAmount)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {activeTab === 'extrato' && (
        <div className="bg-[#20263a] rounded-2xl border border-slate-700/50 overflow-hidden">
          {allHistoryEntries.length === 0 ? (
            <div className="p-8 text-center text-slate-500">Nenhum aporte registrado até o momento.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#181d2f] text-slate-400 text-sm">
                  <tr>
                    <th className="p-4 font-medium">Data</th>
                    <th className="p-4 font-medium">Meta</th>
                    <th className="p-4 font-medium">Descrição</th>
                    <th className="p-4 font-medium text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50 text-slate-200">
                  {allHistoryEntries.map((entry, idx) => (
                    <tr key={entry.id + idx} className="hover:bg-[#252b40] transition-colors">
                      <td className="p-4 text-sm">{new Date(entry.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2 py-1 bg-slate-700/50 text-slate-300 rounded text-xs truncate max-w-[150px]">
                          {entry.goalName}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-slate-200 text-sm">{entry.description}</span>
                      </td>
                      <td className="p-4 text-right">
                        <span className="text-teal-400 font-medium">
                          + {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(entry.amount)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
