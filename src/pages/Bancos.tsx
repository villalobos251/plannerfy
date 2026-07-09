import React, { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { Plus, Trash2, Edit2, Wallet } from 'lucide-react';

export default function Bancos() {
  const { banks, addBank, updateBank, deleteBank } = useFinance();
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: 'Conta Corrente', balance: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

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

  const handleEdit = (bank: any) => {
    setFormData({ name: bank.name, type: bank.type, balance: bank.balance.toString() });
    setEditingId(bank.id);
  };

  const totalBalance = banks.reduce((acc, bank) => acc + bank.balance, 0);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100">Bancos</h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">Gerencie suas contas e instituições</p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-sm text-slate-400">Saldo Total</p>
          <p className="text-xl md:text-2xl font-bold text-teal-400">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalBalance)}
          </p>
        </div>
      </div>

      {(isAdding || editingId) ? (
        <form onSubmit={handleSubmit} className="bg-[#20263a] p-6 rounded-2xl border border-slate-700/50 space-y-4">
          <h3 className="text-xl font-bold text-slate-100">{editingId ? 'Editar Conta' : 'Nova Conta'}</h3>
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
      ) : (
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 text-teal-400 hover:text-teal-300 font-medium">
          <Plus size={20} /> Nova Conta
        </button>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banks.map(bank => (
          <div key={bank.id} className="bg-[#20263a] p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-slate-800 rounded-xl text-teal-400">
                  <Wallet size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-100">{bank.name}</h3>
                  <p className="text-xs text-slate-400">{bank.type}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(bank)} className="text-slate-500 hover:text-teal-400"><Edit2 size={16} /></button>
                <button onClick={() => deleteBank(bank.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={16} /></button>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-sm text-slate-400">Saldo atual</p>
              <p className={`text-2xl font-bold ${bank.balance >= 0 ? 'text-slate-200' : 'text-red-400'}`}>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bank.balance)}
              </p>
            </div>
          </div>
        ))}
        {banks.length === 0 && !isAdding && (
          <div className="col-span-full py-12 text-center text-slate-500">
            <Wallet size={48} className="mx-auto mb-4 opacity-50" />
            <p>Nenhuma conta cadastrada.</p>
          </div>
        )}
      </div>
    </div>
  );
}
