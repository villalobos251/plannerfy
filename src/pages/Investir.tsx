import React, { useState } from 'react';
import { useFinance, Investment } from '../contexts/FinanceContext';
import { TrendingUp, Plus, Minus, Trash2, Edit2, Percent, History, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';

export default function Investir() {
  const { investments, banks, addInvestment, updateInvestment, deleteInvestment, investmentBalance, investmentTransactions, addInvestmentTransaction, addTransaction } = useFinance();
  const [activeTab, setActiveTab] = useState<'investimentos' | 'extrato'>('investimentos');
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', investedAmount: '', expectedReturn: '', actualReturn: '', notes: '', date: '' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingFundsId, setAddingFundsId] = useState<string | null>(null);
  const [fundAmount, setFundAmount] = useState('');

  const [walletModalType, setWalletModalType] = useState<'deposit' | 'withdrawal' | null>(null);
  const [walletAmount, setWalletAmount] = useState('');
  const [walletBankId, setWalletBankId] = useState('');

  React.useEffect(() => {
    if (walletModalType && !walletBankId && banks.length > 0) {
      setWalletBankId(banks[0].id);
    }
  }, [walletModalType, banks, walletBankId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedInvested = Number(formData.investedAmount.toString().replace(/\./g, '').replace(',', '.'));
    const parsedExpectedReturn = Number(formData.expectedReturn.toString().replace(/\./g, '').replace(',', '.'));
    const parsedActualReturn = Number(formData.actualReturn.toString().replace(/\./g, '').replace(',', '.'));

    const finalInvested = isNaN(parsedInvested) ? 0 : parsedInvested;
    const finalExpectedReturn = isNaN(parsedExpectedReturn) ? 0 : parsedExpectedReturn;
    const finalActualReturn = isNaN(parsedActualReturn) ? 0 : parsedActualReturn;

    if (editingId) {
      updateInvestment(editingId, { 
        name: formData.name, 
        investedAmount: finalInvested, 
        expectedReturn: finalExpectedReturn,
        actualReturn: finalActualReturn,
        notes: formData.notes,
        date: formData.date
      });
      setEditingId(null);
    } else {
      if (finalInvested > investmentBalance) {
        alert('Saldo da carteira insuficiente para realizar este investimento inicial.');
        return;
      }

      addInvestment({ 
        name: formData.name, 
        investedAmount: finalInvested, 
        expectedReturn: finalExpectedReturn,
        actualReturn: finalActualReturn,
        notes: formData.notes,
        date: formData.date,
        history: finalInvested > 0 ? [{ id: Date.now().toString(), amount: finalInvested, date: new Date().toISOString(), description: 'Aporte Inicial' }] : []
      });
      
      if (finalInvested > 0) {
        addInvestmentTransaction({
          type: 'investment',
          amount: finalInvested,
          date: new Date().toISOString(),
          description: `Aporte Inicial - ${formData.name}`
        });
      }
      setIsAdding(false);
    }
    setFormData({ name: '', investedAmount: '', expectedReturn: '', actualReturn: '', notes: '', date: '' });
  };

  const handleAddFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingFundsId) return;

    const parsedFund = Number(fundAmount.toString().replace(/\./g, '').replace(',', '.'));
    const finalFund = isNaN(parsedFund) ? 0 : parsedFund;

    if (finalFund !== 0) {
      if (finalFund > 0 && finalFund > investmentBalance) {
        alert('Saldo da carteira insuficiente para realizar este aporte.');
        return;
      }

      const inv = investments.find(i => i.id === addingFundsId);
      if (inv) {
        const newHistory = [...(inv.history || []), { 
          id: Date.now().toString(), 
          amount: finalFund, 
          date: new Date().toISOString(), 
          description: finalFund > 0 ? 'Aporte' : 'Retirada'
        }];
        updateInvestment(inv.id, { 
          investedAmount: inv.investedAmount + finalFund,
          history: newHistory
        });

        if (finalFund > 0) {
          addInvestmentTransaction({
            type: 'investment',
            amount: finalFund,
            date: new Date().toISOString(),
            description: `Aporte - ${inv.name}`
          });
        } else {
          addInvestmentTransaction({
            type: 'return',
            amount: Math.abs(finalFund),
            date: new Date().toISOString(),
            description: `Retorno de Investimento - ${inv.name}`
          });
        }
      }
    }
    setAddingFundsId(null);
    setFundAmount('');
  };

  const handleWalletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletModalType) return;
    
    const parsedAmt = Number(walletAmount.toString().replace(/\./g, '').replace(',', '.'));
    const finalAmt = isNaN(parsedAmt) ? 0 : parsedAmt;
    if (finalAmt <= 0) return;

    if (walletModalType === 'withdrawal' && finalAmt > investmentBalance) {
      alert("Saldo insuficiente para retirada.");
      return;
    }

    addInvestmentTransaction({
      type: walletModalType,
      amount: finalAmt,
      date: new Date().toISOString(),
      description: walletModalType === 'deposit' ? 'Depósito em Carteira' : 'Retirada da Carteira'
    });

    if (walletBankId) {
      addTransaction({
        type: walletModalType === 'deposit' ? 'expense' : 'income',
        description: walletModalType === 'deposit' ? 'Depósito na Carteira de Investimentos' : 'Retirada da Carteira de Investimentos',
        amount: finalAmt,
        date: new Date().toISOString().split('T')[0],
        bankId: walletBankId,
        categoryId: 'investimentos',
        status: 'paid'
      });
    }
    setWalletModalType(null);
    setWalletAmount('');
    setWalletBankId('');
    setWalletAmount('');
  };

  const walletEntries = investmentTransactions.map(t => ({
    id: t.id,
    date: t.date,
    invName: 'Carteira',
    description: t.description,
    amount: (t.type === 'deposit' || t.type === 'return') ? t.amount : -t.amount,
    type: t.type
  }));

  const historyEntries = investments.flatMap(i => (i.history || []).map(h => ({ ...h, invName: i.name, type: 'history' })));

  const allHistoryEntries = [...walletEntries, ...historyEntries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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
      <div className="bg-gradient-to-br from-[#20263a] to-[#1a1f33] p-6 rounded-2xl border border-slate-700/50 shadow-lg mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-4 bg-teal-500/10 rounded-xl text-teal-400">
            <Wallet size={32} />
          </div>
          <div>
            <h3 className="text-slate-400 text-sm font-medium mb-1">Saldo Disponível na Carteira</h3>
            <p className="text-3xl lg:text-4xl font-bold text-slate-100">
              <AnimatedCounter value={investmentBalance} />
            </p>
          </div>
        </div>
        <div className="relative z-10 flex gap-3 w-full md:w-auto">
          <button onClick={() => setWalletModalType('withdrawal')} className="flex-1 md:flex-none px-4 py-2.5 bg-[#181d2f] hover:bg-[#252b40] text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-700/50 flex items-center justify-center gap-2 shadow-sm">
            <Minus size={16} /> Retirar
          </button>
          <button onClick={() => setWalletModalType('deposit')} className="flex-1 md:flex-none px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-900 text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm">
            <Plus size={16} /> Adicionar Saldo
          </button>
        </div>
      </div>

      {walletModalType && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4">
          <form onSubmit={handleWalletSubmit} className="bg-[#20263a] rounded-2xl w-full max-w-md border border-slate-700/50 overflow-hidden shadow-2xl">
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-100 mb-4 flex items-center gap-2">
                <Wallet className="text-teal-400" /> 
                {walletModalType === 'deposit' ? 'Adicionar Saldo' : 'Retirar Saldo'}
              </h3>
              <p className="text-slate-400 mb-6 text-sm">
                {walletModalType === 'deposit' 
                  ? 'Isolando dinheiro na carteira para futuros investimentos.' 
                  : 'Retirando dinheiro da sua carteira de investimentos.'}
              </p>
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Valor da {walletModalType === 'deposit' ? 'Entrada' : 'Retirada'} (R$)
                </label>
                <input autoFocus required type="text" inputMode="decimal" value={walletAmount} onChange={e => {
                  const val = e.target.value.replace(/[^0-9.,]/g, '');
                  setWalletAmount(val)
                }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-2xl text-slate-100 outline-none focus:border-teal-400" placeholder="0,00" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Conta para {walletModalType === 'deposit' ? 'Saída' : 'Entrada'}</label>
                <select 
                  required
                  value={walletBankId}
                  onChange={e => setWalletBankId(e.target.value)}
                  className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-slate-200 outline-none focus:border-teal-400"
                >
                  <option value="" disabled>Selecione a conta</option>
                  {banks.map(b => <option key={b.id} value={b.id}>{b.name} (R$ {b.balance.toFixed(2)})</option>)}
                </select>
              </div>
            </div>
            <div className="bg-[#181d2f] p-4 flex justify-end gap-3 border-t border-slate-700/50">
              <button type="button" onClick={() => { setWalletModalType(null); setWalletAmount(''); }} className="px-4 py-2 text-slate-400 hover:text-slate-200 font-medium">Cancelar</button>
              <button type="submit" className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg shadow-lg">Confirmar</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100 flex items-center gap-3">
            <TrendingUp className="text-teal-400" /> Investimentos
          </h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">Gerencie seu portfólio de investimentos</p>
        </div>
        <div className="flex bg-[#181d2f] p-1 rounded-xl border border-slate-700/50">
          <button 
            onClick={() => setActiveTab('investimentos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'investimentos' ? 'bg-teal-500 text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <TrendingUp size={16} /> Meus Investimentos
          </button>
          <button 
            onClick={() => setActiveTab('extrato')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'extrato' ? 'bg-teal-500 text-slate-900' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <History size={16} /> Extrato
          </button>
        </div>
      </div>

      {activeTab === 'investimentos' && (
        <>
          {(isAdding || editingId) ? (
            <form onSubmit={handleSubmit} className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm text-slate-400 mb-1">Nome do Investimento</label>
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Data</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Valor Investido (R$)</label>
                  <input required type="text" inputMode="decimal" value={formData.investedAmount} onChange={e => {
                    const val = e.target.value.replace(/[^0-9.,]/g, '');
                    setFormData({...formData, investedAmount: val})
                  }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Retorno Esperado (%)</label>
                  <input required type="text" inputMode="decimal" value={formData.expectedReturn} onChange={e => {
                    const val = e.target.value.replace(/[^0-9.,\-]/g, '');
                    setFormData({...formData, expectedReturn: val})
                  }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Retorno Atual (R$)</label>
                  <input type="text" inputMode="decimal" value={formData.actualReturn} onChange={e => {
                    const val = e.target.value.replace(/[^0-9.,\-]/g, '');
                    setFormData({...formData, actualReturn: val})
                  }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-sm text-slate-400 mb-1">Observações</label>
                  <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" rows={2}></textarea>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg">{editingId ? 'Salvar' : 'Adicionar'}</button>
              </div>
            </form>
          ) : (
            <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 text-teal-400 hover:text-teal-300 font-medium">
              <Plus size={20} /> Novo Investimento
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
                  <p className="text-slate-400 mb-6 text-sm">Adicione um novo valor ao seu investimento. Ele será registrado no extrato.</p>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Valor do Aporte (R$)</label>
                    <input autoFocus required type="text" inputMode="decimal" value={fundAmount} onChange={e => {
                      const val = e.target.value.replace(/[^0-9.,\-]/g, '');
                      setFundAmount(val)
                    }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-2xl text-slate-100 outline-none focus:border-teal-400" placeholder="0,00" />
                    <p className="text-xs text-slate-500 mt-2">Use um valor negativo para registrar saques.</p>
                  </div>
                </div>
                <div className="bg-[#181d2f] p-4 flex justify-end gap-3 border-t border-slate-700/50">
                  <button type="button" onClick={() => { setAddingFundsId(null); setFundAmount(''); }} className="px-4 py-2 text-slate-400 hover:text-slate-200 font-medium">Cancelar</button>
                  <button type="submit" className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg shadow-lg">Confirmar Valor</button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {investments.map(inv => {
              const roi = inv.investedAmount > 0 ? ((inv.actualReturn / inv.investedAmount) * 100).toFixed(2) : 0;
              return (
                <div key={inv.id} className="bg-[#20263a] p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-slate-100">{inv.name}</h3>
                      <p className="text-xs text-slate-400 mt-1">Data: {new Date(inv.date).toLocaleDateString('pt-BR')}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setAddingFundsId(inv.id)} className="text-teal-400 hover:text-teal-300" title="Adicionar Aporte"><TrendingUp size={18} /></button>
                      <button onClick={() => { setFormData({ name: inv.name, investedAmount: inv.investedAmount.toString(), expectedReturn: inv.expectedReturn.toString(), actualReturn: inv.actualReturn.toString(), notes: inv.notes, date: inv.date }); setEditingId(inv.id); }} className="text-slate-500 hover:text-teal-400"><Edit2 size={16} /></button>
                      <button onClick={() => deleteInvestment(inv.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={16} /></button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="bg-[#181d2f] p-4 rounded-xl border border-slate-700/30">
                      <p className="text-xs text-slate-400 mb-1">Investido</p>
                      <p className="text-lg font-bold text-slate-200">
                        <AnimatedCounter value={inv.investedAmount} />
                      </p>
                    </div>
                    <div className="bg-[#181d2f] p-4 rounded-xl border border-slate-700/30">
                      <p className="text-xs text-slate-400 mb-1">Atual</p>
                      <p className="text-lg font-bold text-teal-400">
                        <AnimatedCounter value={inv.investedAmount + inv.actualReturn} />
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2 px-2">
                    <div className="flex items-center gap-1.5 text-sm text-slate-400">
                      <span>Esperado:</span>
                      <span className="font-semibold text-slate-300">{inv.expectedReturn}%</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm">
                      <span className="text-slate-400">ROI Atual:</span>
                      <span className={`font-bold flex items-center ${Number(roi) >= 0 ? 'text-teal-400' : 'text-red-400'}`}>
                        {Number(roi) > 0 && '+'}{roi}%
                      </span>
                    </div>
                  </div>
                  {inv.notes && <p className="text-sm text-slate-500 mt-2 px-2 border-t border-slate-700/50 pt-2">{inv.notes}</p>}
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
                    <th className="p-4 font-medium">Tipo / Origem</th>
                    <th className="p-4 font-medium">Status</th>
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
                          {entry.invName}
                        </span>
                      </td>
                      <td className="p-4">
                        {entry.type === 'deposit' && <span className="text-teal-400 text-xs bg-teal-400/10 px-2 py-1 rounded font-medium">Entrada</span>}
                        {(entry.type === 'withdrawal' || entry.type === 'investment') && <span className="text-red-400 text-xs bg-red-400/10 px-2 py-1 rounded font-medium">Saída / Retirada</span>}
                        {entry.type === 'return' && <span className="text-teal-400 text-xs bg-teal-400/10 px-2 py-1 rounded font-medium">Retorno</span>}
                        {entry.type === 'history' && <span className="text-indigo-400 text-xs bg-indigo-400/10 px-2 py-1 rounded font-medium">Aporte de Investimento</span>}
                      </td>
                      <td className="p-4">
                        <span className="text-slate-200 text-sm">{entry.description}</span>
                      </td>
                      <td className="p-4 text-right">
                        <span className={`font-medium ${entry.amount >= 0 ? 'text-teal-400' : 'text-red-400'}`}>
                          {entry.amount >= 0 ? '+ ' : ''}{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(entry.amount)}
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

