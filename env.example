import React, { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import { History as HistoryIcon, ArrowUpRight, ArrowDownRight, RefreshCw, Trash2, Edit2 } from 'lucide-react';

export default function Historico() {
  const { transactions, banks, deleteTransaction, setIsTransactionModalOpen } = useFinance();
  const [filterType, setFilterType] = useState('all');

  const filteredTransactions = transactions
    .filter(t => filterType === 'all' || t.type === filterType)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getBankName = (id: string) => banks.find(b => b.id === id)?.name || 'Banco Desconhecido';

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-100 flex items-center gap-3">
            <HistoryIcon className="text-teal-400" /> Histórico
          </h2>
          <p className="text-sm md:text-base text-slate-400 mt-1">Acompanhe todas as suas movimentações</p>
        </div>
        <div className="w-full md:w-auto">
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full md:w-auto bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-sm text-slate-200 outline-none focus:border-teal-400"
          >
            <option value="all">Todas</option>
            <option value="income">Receitas</option>
            <option value="expense">Despesas</option>
            <option value="transfer">Transferências</option>
          </select>
        </div>
      </div>

      <div className="bg-[#20263a] rounded-2xl border border-slate-700/50 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700/50 text-slate-400 text-sm">
                <th className="p-4 font-medium">Data</th>
                <th className="p-4 font-medium">Descrição</th>
                <th className="p-4 font-medium">Banco / Conta</th>
                <th className="p-4 font-medium text-right">Valor</th>
                <th className="p-4 font-medium text-center">Modificar</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Nenhuma transação encontrada.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(t => (
                  <tr key={t.id} className="border-b border-slate-700/50 last:border-0 hover:bg-[#252b40] transition-colors">
                    <td className="p-4 text-slate-300">
                      {new Date(t.date).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${t.type === 'income' ? 'bg-teal-500/10 text-teal-400' : t.type === 'expense' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                          {t.type === 'income' ? <ArrowUpRight size={16} /> : t.type === 'expense' ? <ArrowDownRight size={16} /> : <RefreshCw size={16} />}
                        </div>
                        <span className="font-medium text-slate-200">{t.description}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-slate-400">
                      {getBankName(t.bankId)}
                    </td>
                    <td className={`p-4 text-right font-bold ${t.type === 'income' ? 'text-teal-400' : t.type === 'expense' ? 'text-red-400' : 'text-slate-300'}`}>
                      {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.amount)}
                    </td>
                    <td className="p-4 text-center">
                      <button onClick={() => deleteTransaction(t.id)} className="p-2 text-slate-500 hover:text-red-400 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
