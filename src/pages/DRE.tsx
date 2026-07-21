import React, { useState } from 'react';
import { useFinance } from '../contexts/FinanceContext';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';

export default function DRE() {
  const { transactions } = useFinance();
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');

  const filteredTransactions = transactions.filter(t => {
    if (!dateStart && !dateEnd) return true;
    const txDate = new Date(t.date).getTime();
    const start = dateStart ? new Date(dateStart).getTime() : 0;
    const end = dateEnd ? new Date(dateEnd).getTime() + 86400000 : Infinity;
    return txDate >= start && txDate <= end;
  });

  const income = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const profit = income - expense;

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('DRE - Demonstrativo de Resultado', 14, 20);
    if (dateStart || dateEnd) {
      doc.text(`Período: ${dateStart || 'Início'} até ${dateEnd || 'Atual'}`, 14, 28);
    }
    
    autoTable(doc, {
      startY: (dateStart || dateEnd) ? 35 : 30,
      head: [['Descrição', 'Valor (R$)']],
      body: [
        ['Receitas Operacionais', income.toFixed(2)],
        ['(-) Despesas Operacionais', expense.toFixed(2)],
        ['(=) Resultado Líquido', profit.toFixed(2)],
      ],
      theme: 'grid',
    });
    
    doc.save('DRE_Plannerfy.pdf');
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
      <div className="flex flex-col bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm gap-4">
        <div className="flex justify-between items-start md:items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-100 flex items-center gap-3">
              <FileText className="text-teal-400" /> DRE
            </h2>
            <p className="text-sm md:text-base text-slate-400 mt-1">Demonstrativo do Resultado em tempo real</p>
          </div>
          <button 
            onClick={exportPDF} 
            className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-3 md:py-2 bg-slate-800 hover:bg-slate-700 text-teal-400 rounded-lg transition-colors border border-slate-700 font-medium"
          >
            <Download size={18} /> Exportar PDF
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Data Inicial</label>
            <input 
              type="date" 
              value={dateStart} 
              onChange={(e) => setDateStart(e.target.value)}
              className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-teal-400"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Data Final</label>
            <input 
              type="date" 
              value={dateEnd} 
              onChange={(e) => setDateEnd(e.target.value)}
              className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2 text-sm text-slate-200 outline-none focus:border-teal-400"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#20263a] rounded-2xl border border-slate-700/50 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-700/50">
          <h3 className="text-lg font-bold text-slate-200">Resumo Financeiro</h3>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-300">Receitas</span>
            <span className="font-bold text-teal-400">
              <AnimatedCounter value={income} />
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-slate-700/50 pb-4">
            <span className="text-slate-300">(-) Despesas</span>
            <span className="font-bold text-red-400">
              <AnimatedCounter value={expense} />
            </span>
          </div>
          
          <div className="flex justify-between items-center pt-2">
            <span className="text-lg font-bold text-slate-100">Resultado Líquido</span>
            <span className={`text-xl font-bold ${profit >= 0 ? 'text-teal-400' : 'text-red-400'}`}>
              <AnimatedCounter value={profit} />
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
