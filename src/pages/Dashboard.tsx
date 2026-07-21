import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Wallet, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { useFinance } from '../contexts/FinanceContext';
import { motion } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';

export default function Dashboard() {
  const { session, transactions, banks, investments, investmentBalance } = useFinance();

  const totalBalance = useMemo(() => banks.reduce((acc, bank) => acc + bank.balance, 0), [banks]);
  
  const currentMonthIncome = useMemo(() => {
    const now = new Date();
    return transactions
      .filter(t => t.type === 'income' && new Date(t.date).getMonth() === now.getMonth() && new Date(t.date).getFullYear() === now.getFullYear())
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  const currentMonthExpenses = useMemo(() => {
    const now = new Date();
    return transactions
      .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === now.getMonth() && new Date(t.date).getFullYear() === now.getFullYear())
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  const totalInvestments = useMemo(() => {
    const activeInvestments = investments.reduce((acc, inv) => acc + (inv.investedAmount || 0) + (inv.actualReturn || 0), 0);
    return activeInvestments + (investmentBalance || 0);
  }, [investments, investmentBalance]);

  // Simplify chart data generation for the current year
  const chartData = useMemo(() => {
    const data = [];
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const currentYear = new Date().getFullYear();

    for (let i = 0; i < 12; i++) {
      const monthTransactions = transactions.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === i && d.getFullYear() === currentYear;
      });

      const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const expenses = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

      if (income > 0 || expenses > 0 || i <= new Date().getMonth()) {
        data.push({ name: months[i], income, expenses });
      }
    }
    return data.length > 0 ? data : [{ name: months[new Date().getMonth()], income: 0, expenses: 0 }];
  }, [transactions]);

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8"
    >
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">Visão Geral</h2>
          <p className="text-slate-400 mt-1 text-sm md:text-base">Bem-vindo ao Plannerfy. Seu controle financeiro em um só lugar.</p>
        </div>
        {/* Only a placeholder status since anon key might be empty */}
        <div className="text-xs md:text-sm font-medium px-4 py-2 bg-[#20263a] border border-slate-700/50 rounded-full shadow-sm text-slate-300 flex items-center gap-2 w-full md:w-auto">
          <div className={`w-2 h-2 rounded-full ${session ? 'bg-teal-400' : 'bg-amber-500'}`}></div>
          {session ? 'Conectado' : 'Modo Offline (Local)'}
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-400">Saldo Atual</p>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <Wallet size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-100 mt-4">
              <AnimatedCounter value={totalBalance} />
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Todas as contas
            </p>
          </div>
        </div>

        <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-400">Receitas (Mês)</p>
            <div className="p-2 bg-teal-500/10 text-teal-400 rounded-lg">
              <TrendingUp size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-100 mt-4">
              <AnimatedCounter value={currentMonthIncome} />
            </h3>
          </div>
        </div>

        <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-400">Despesas (Mês)</p>
            <div className="p-2 bg-red-500/10 text-red-400 rounded-lg">
              <TrendingDown size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-100 mt-4">
              <AnimatedCounter value={currentMonthExpenses} />
            </h3>
          </div>
        </div>

        <div className="bg-[#20263a] p-5 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <p className="text-sm font-medium text-slate-400">Investimentos</p>
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
              <DollarSign size={20} />
            </div>
          </div>
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-100 mt-4">
              <AnimatedCounter value={totalInvestments} />
            </h3>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-[#20263a] p-4 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
          <h3 className="text-base md:text-lg font-bold text-slate-100 mb-4 md:mb-6">Fluxo de Caixa</h3>
          <div className="h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(value) => `${value >= 1000 ? `${value/1000}k` : value}`} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#181d2f', borderRadius: '12px', border: '1px solid rgba(51, 65, 85, 0.5)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#f1f5f9' }}
                  formatter={(value: number) => [formatCurrency(value), '']} 
                />
                <Area type="monotone" dataKey="income" name="Receitas" stroke="#2dd4bf" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" isAnimationActive={true} animationDuration={1500} animationEasing="ease-out" />
                <Area type="monotone" dataKey="expenses" name="Despesas" stroke="#f87171" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" isAnimationActive={true} animationDuration={1500} animationEasing="ease-out" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#20263a] p-4 md:p-6 rounded-2xl border border-slate-700/50 shadow-sm">
          <h3 className="text-base md:text-lg font-bold text-slate-100 mb-4 md:mb-6">Receitas vs Despesas</h3>
          <div className="h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(value) => `${value >= 1000 ? `${value/1000}k` : value}`} />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#181d2f', borderRadius: '12px', border: '1px solid rgba(51, 65, 85, 0.5)', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#f1f5f9' }}
                  formatter={(value: number) => [formatCurrency(value), '']} 
                />
                <Bar dataKey="income" name="Receitas" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={true} animationDuration={1500} animationEasing="ease-out" />
                <Bar dataKey="expenses" name="Despesas" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={true} animationDuration={1500} animationEasing="ease-out" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
