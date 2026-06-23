import React, { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { Plus, Trash2, Edit2, CheckCircle2, Clock } from 'lucide-react';

export default function ContasFixas() {
  const { fixedBills, addFixedBill, updateFixedBill, deleteFixedBill } = useFinance();
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', amount: '', dueDate: '', status: 'pending' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(formData.amount.toString().replace(/\./g, '').replace(',', '.'));
    const finalAmount = isNaN(parsedAmount) ? 0 : parsedAmount;

    if (editingId) {
      updateFixedBill(editingId, { name: formData.name, amount: finalAmount, dueDate: formData.dueDate, status: formData.status as any });
      setEditingId(null);
    } else {
      addFixedBill({ name: formData.name, amount: finalAmount, dueDate: formData.dueDate, status: formData.status as any });
      setIsAdding(false);
    }
    setFormData({ name: '', amount: '', dueDate: '', status: 'pending' });
  };

  const toggleStatus = (id: string, currentStatus: string) => {
    updateFixedBill(id, { status: currentStatus === 'paid' ? 'pending' : 'paid' });
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-100">Contas Fixas</h2>
        <p className="text-sm md:text-base text-slate-400 mt-1">Gerencie suas despesas recorrentes</p>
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

      <div className="space-y-3">
        {fixedBills.map(bill => (
          <div key={bill.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#20263a] p-4 rounded-xl border border-slate-700/50 gap-4">
            <div className="flex items-center gap-4">
              <button onClick={() => toggleStatus(bill.id, bill.status)} className={`p-2 rounded-full transition-colors flex-shrink-0 ${bill.status === 'paid' ? 'text-teal-400 bg-teal-400/10' : 'text-slate-500 bg-slate-800 hover:bg-slate-700'}`}>
                {bill.status === 'paid' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
              </button>
              <div>
                <h4 className={`font-bold ${bill.status === 'paid' ? 'text-slate-400 line-through' : 'text-slate-200'}`}>{bill.name}</h4>
                <p className="text-xs text-slate-500">Vence dia {bill.dueDate}</p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-6 ml-14 sm:ml-0">
              <p className={`font-bold ${bill.status === 'paid' ? 'text-slate-500' : 'text-red-400'}`}>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bill.amount)}
              </p>
              <div className="flex gap-2">
                <button onClick={() => { setFormData({ name: bill.name, amount: bill.amount.toString(), dueDate: bill.dueDate, status: bill.status }); setEditingId(bill.id); }} className="p-2 text-slate-500 hover:text-teal-400"><Edit2 size={16} /></button>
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
    </div>
  );
}
