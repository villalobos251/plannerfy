import React, { useState } from 'react';
import { useFinance, FixedBill } from '../contexts/FinanceContext';
import { Plus, Trash2, Edit2, CheckCircle2, Clock, X } from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';

export default function ContasFixas() {
  const { fixedBills, addFixedBill, updateFixedBill, deleteFixedBill, banks, addTransaction } = useFinance();
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<{
    name: string;
    amount: string;
    dueDate: string;
    status: 'pending' | 'paid';
    type: 'infinite' | 'installment';
    installments: string;
    currentInstallment: string;
  }>({ name: '', amount: '', dueDate: '', status: 'pending', type: 'infinite', installments: '', currentInstallment: '1' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const [payModalBill, setPayModalBill] = useState<FixedBill | null>(null);
  const [payBankId, setPayBankId] = useState('');
  const [payMode, setPayMode] = useState<'current' | 'total'>('current');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(formData.amount.toString().replace(/\./g, '').replace(',', '.'));
    const finalAmount = isNaN(parsedAmount) ? 0 : parsedAmount;
    
    const installmentsNum = formData.type === 'installment' ? Number(formData.installments) : null;
    const currentInstallmentNum = formData.type === 'installment' ? Number(formData.currentInstallment) || 1 : null;

    if (editingId) {
      updateFixedBill(editingId, { 
        name: formData.name, 
        amount: finalAmount, 
        dueDate: formData.dueDate, 
        status: formData.status as any,
        installments: installmentsNum,
        currentInstallment: currentInstallmentNum
      });
      setEditingId(null);
    } else {
      addFixedBill({ 
        name: formData.name, 
        amount: finalAmount, 
        dueDate: formData.dueDate, 
        status: formData.status as any,
        installments: installmentsNum,
        currentInstallment: currentInstallmentNum
      });
      setIsAdding(false);
    }
    setFormData({ name: '', amount: '', dueDate: '', status: 'pending', type: 'infinite', installments: '', currentInstallment: '1' });
  };

  const handleToggleClick = (bill: FixedBill) => {
    if (bill.status === 'paid') {
      updateFixedBill(bill.id, { status: 'pending' });
    } else {
      setPayModalBill(bill);
      if (banks.length > 0) setPayBankId(banks[0].id);
      setPayMode('current');
    }
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModalBill || !payBankId) return;

    const date = new Date().toISOString().split('T')[0];
    let amountToPay = payModalBill.amount;

    if (payModalBill.installments && payMode === 'total') {
      const current = payModalBill.currentInstallment || 1;
      const remaining = payModalBill.installments - current + 1;
      amountToPay = payModalBill.amount * remaining;
    }

    addTransaction({
      type: 'expense',
      description: `Pgto Fatura: ${payModalBill.name}${payModalBill.installments && payMode === 'current' ? ` (${payModalBill.currentInstallment || 1}/${payModalBill.installments})` : (payMode === 'total' && payModalBill.installments ? ' (Quitação Total)' : '')}`,
      amount: amountToPay,
      date,
      bankId: payBankId,
      categoryId: 'contas_fixas',
      status: 'paid'
    });

    if (payModalBill.installments) {
      if (payMode === 'total') {
        updateFixedBill(payModalBill.id, { 
          status: 'paid', 
          currentInstallment: payModalBill.installments 
        });
      } else {
        const next = (payModalBill.currentInstallment || 1) + 1;
        if (next > payModalBill.installments) {
          updateFixedBill(payModalBill.id, { status: 'paid', currentInstallment: payModalBill.installments });
        } else {
          updateFixedBill(payModalBill.id, { status: 'paid', currentInstallment: next });
        }
      }
    } else {
      updateFixedBill(payModalBill.id, { status: 'paid' });
    }

    setPayModalBill(null);
  };

  const totalAmount = fixedBills.reduce((acc, bill) => acc + bill.amount, 0);
  const totalPaid = fixedBills.filter(b => b.status === 'paid').reduce((acc, bill) => acc + bill.amount, 0);
  const totalPending = fixedBills.filter(b => b.status === 'pending').reduce((acc, bill) => acc + bill.amount, 0);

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
      <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-100">Contas Fixas</h2>
        <p className="text-sm md:text-base text-slate-400 mt-1">Gerencie suas despesas recorrentes</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#20263a] p-4 rounded-xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-slate-400 mb-1">Total Mensal</p>
          <p className="text-xl md:text-2xl font-bold text-slate-100">
            <AnimatedCounter value={totalAmount} />
          </p>
        </div>
        <div className="bg-[#20263a] p-4 rounded-xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-slate-400 mb-1">Total Pago</p>
          <p className="text-xl md:text-2xl font-bold text-teal-400">
            <AnimatedCounter value={totalPaid} />
          </p>
        </div>
        <div className="bg-[#20263a] p-4 rounded-xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
          <p className="text-sm font-medium text-slate-400 mb-1">Total Pendente</p>
          <p className="text-xl md:text-2xl font-bold text-red-400">
            <AnimatedCounter value={totalPending} />
          </p>
        </div>
      </div>

      {(isAdding || editingId) ? (
        <form onSubmit={handleSubmit} className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-slate-400 mb-1">Descrição</label>
              <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Valor (R$)</label>
              <input required type="text" inputMode="decimal" value={formData.amount} onChange={e => {
                const val = e.target.value.replace(/[^0-9.,]/g, '');
                setFormData({...formData, amount: val})
              }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Dia Vencimento</label>
              <input required type="number" min="1" max="31" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" placeholder="Ex: 5" />
            </div>
            
            <div className="md:col-span-4 flex gap-6 mt-2">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input type="radio" checked={formData.type === 'infinite'} onChange={() => setFormData({...formData, type: 'infinite'})} className="accent-teal-500 w-4 h-4" />
                Conta Fixa (Contínua)
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input type="radio" checked={formData.type === 'installment'} onChange={() => setFormData({...formData, type: 'installment'})} className="accent-teal-500 w-4 h-4" />
                Compra Parcelada
              </label>
            </div>

            {formData.type === 'installment' && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-sm text-slate-400 mb-1">Quantidade Total de Parcelas</label>
                  <input required type="number" min="1" value={formData.installments} onChange={e => setFormData({...formData, installments: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" placeholder="Ex: 12" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm text-slate-400 mb-1">Parcela Atual (Opcional)</label>
                  <input type="number" min="1" value={formData.currentInstallment} onChange={e => setFormData({...formData, currentInstallment: e.target.value})} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400" placeholder="Ex: 1" />
                </div>
              </>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg">{editingId ? 'Salvar' : 'Adicionar'}</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 text-teal-400 hover:text-teal-300 font-medium">
          <Plus size={20} /> Nova Conta Fixa
        </button>
      )}

      {payModalBill && (
        <div className="fixed inset-0 bg-[#0f172a]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1f263c] border border-slate-700/50 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-slate-700/50">
              <h3 className="text-xl font-bold text-slate-100">Pagar Fatura</h3>
              <button onClick={() => setPayModalBill(null)} className="text-slate-400 hover:text-slate-200">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handlePay} className="p-6 space-y-4">
              <div>
                <p className="text-slate-300 mb-2 font-medium">{payModalBill.name}</p>
                {payModalBill.installments && (
                  <div className="flex bg-[#181d2f] p-1 rounded-xl mb-4">
                    <button 
                      type="button"
                      onClick={() => setPayMode('current')}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${payMode === 'current' ? 'bg-teal-500 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      Pagar Parcela Atual
                    </button>
                    <button 
                      type="button"
                      onClick={() => setPayMode('total')}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${payMode === 'total' ? 'bg-teal-500 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      Quitar Totalmente
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Conta/Banco de Saída</label>
                <select 
                  required
                  value={payBankId}
                  onChange={e => setPayBankId(e.target.value)}
                  className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400"
                >
                  {banks.length === 0 ? <option value="">Cadastre um banco</option> : null}
                  {banks.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={banks.length === 0}
                  className="w-full bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-bold py-3 rounded-xl transition-colors shadow-lg shadow-teal-500/20 disabled:opacity-50"
                >
                  Confirmar Pagamento ({new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(payMode === 'total' && payModalBill.installments ? payModalBill.amount * (payModalBill.installments - (payModalBill.currentInstallment || 1) + 1) : payModalBill.amount)})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {fixedBills.map(bill => (
          <div key={bill.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#20263a] p-4 rounded-xl border border-slate-700/50 gap-4">
            <div className="flex items-center gap-4">
              <button onClick={() => handleToggleClick(bill)} className={`p-2 rounded-full transition-colors flex-shrink-0 ${bill.status === 'paid' ? 'text-teal-400 bg-teal-400/10' : 'text-slate-500 bg-slate-800 hover:bg-slate-700'}`}>
                {bill.status === 'paid' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
              </button>
              <div>
                <h4 className={`font-bold ${bill.status === 'paid' ? 'text-slate-400 line-through' : 'text-slate-200'}`}>{bill.name}</h4>
                <p className="text-xs text-slate-500">
                  Vence dia {bill.dueDate}
                  {bill.installments ? ` • Parcela ${bill.currentInstallment || 1}/${bill.installments}` : ' • Conta Contínua'}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-6 ml-14 sm:ml-0">
              <p className={`font-bold ${bill.status === 'paid' ? 'text-slate-500' : 'text-red-400'}`}>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bill.amount)}
              </p>
              <div className="flex gap-2">
                <button onClick={() => { 
                  setFormData({ 
                    name: bill.name, 
                    amount: bill.amount.toString(), 
                    dueDate: bill.dueDate, 
                    status: bill.status,
                    type: bill.installments ? 'installment' : 'infinite',
                    installments: bill.installments?.toString() || '',
                    currentInstallment: bill.currentInstallment?.toString() || '1'
                  }); 
                  setEditingId(bill.id); 
                }} className="p-2 text-slate-500 hover:text-teal-400"><Edit2 size={16} /></button>
                <button onClick={() => deleteFixedBill(bill.id)} className="p-2 text-slate-500 hover:text-red-400"><Trash2 size={16} /></button>
              </div>
            </div>
          </div>
        ))}
        {fixedBills.length === 0 && !isAdding && (
          <div className="py-12 text-center text-slate-500">
            <p>Nenhuma conta fixa cadastrada.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
