import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export type TransactionType = 'income' | 'expense' | 'transfer';
export type TransactionStatus = 'paid' | 'pending';

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  date: string;
  bankId: string;
  categoryId: string;
  status: TransactionStatus;
}

export interface Bank {
  id: string;
  name: string;
  balance: number;
  type: string;
}

export interface BankDeposit {
  id: string;
  bankId: string;
  bankName: string;
  amount: number;
  date: string;
  description: string;
}

export interface FixedBill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending';
  installments?: number | null;
  currentInstallment?: number | null;
}

export interface GoalHistoryEntry {
  id: string;
  amount: number;
  date: string;
  description: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  history?: GoalHistoryEntry[];
}

export interface Investment {
  id: string;
  name: string;
  investedAmount: number;
  expectedReturn: number;
  actualReturn: number;
  notes: string;
  date: string;
  history?: GoalHistoryEntry[];
}

export interface InvestmentWalletTransaction {
  id: string;
  type: 'deposit' | 'withdrawal' | 'investment' | 'return';
  amount: number;
  date: string;
  description: string;
}

export interface AppSettings {

  email?: string;
  password?: string;
  username: string;
  avatarUrl: string | null;
}

// default:
const defaultSettings: AppSettings = {
  email: '',
  username: 'Usuário',
  avatarUrl: null
};

interface FinanceContextType {
  dataLoaded: boolean;
  session: any;
  transactions: Transaction[];
  banks: Bank[];
  fixedBills: FixedBill[];
  goals: Goal[];
  investments: Investment[];
  settings: AppSettings;
  isAuthenticated: boolean;
  investmentBalance: number;
  investmentTransactions: InvestmentWalletTransaction[];
  addInvestmentTransaction: (t: Omit<InvestmentWalletTransaction, 'id'>) => void;
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, t: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addBank: (b: Omit<Bank, 'id'>) => void;
  updateBank: (id: string, b: Partial<Bank>) => void;
  deleteBank: (id: string) => void;
  addFixedBill: (fb: Omit<FixedBill, 'id'>) => void;
  updateFixedBill: (id: string, fb: Partial<FixedBill>) => void;
  deleteFixedBill: (id: string) => void;
  addGoal: (g: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, g: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addInvestment: (inv: Omit<Investment, 'id'>) => void;
  updateInvestment: (id: string, inv: Partial<Investment>) => void;
  deleteInvestment: (id: string) => void;
  isTransactionModalOpen: boolean;
  setIsTransactionModalOpen: (isOpen: boolean) => void;
  updateSettings: (s: Partial<AppSettings>) => void;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (email: string, pass: string, name: string) => Promise<string | undefined>;
  bankDeposits: BankDeposit[];
  depositBalance: (bankId: string, amount: number, date: string, description: string) => void;
  deleteBankDeposit: (id: string) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within a FinanceProvider');
  return context;
};

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [fixedBills, setFixedBills] = useState<FixedBill[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('plannerfy_is_authenticated') === 'true';
  });
  const [investmentBalance, setInvestmentBalance] = useState<number>(0);
  const [investmentTransactions, setInvestmentTransactions] = useState<InvestmentWalletTransaction[]>([]);
  const [bankDeposits, setBankDeposits] = useState<BankDeposit[]>([]);
  
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  // Load initial data
  useEffect(() => {
    const loadUserData = async (userId: string) => {
      // First, load from localStorage so we show the cached data instantly!
      const localData = localStorage.getItem(`plannerfy_data_${userId}`);
      if (localData) {
        try {
          const parsed = JSON.parse(localData);
          if (parsed.transactions) setTransactions(parsed.transactions);
          if (parsed.banks) setBanks(parsed.banks);
          if (parsed.fixedBills) setFixedBills(parsed.fixedBills);
          if (parsed.goals) setGoals(parsed.goals);
          if (parsed.investments) setInvestments(parsed.investments);
          if (parsed.investmentTransactions) setInvestmentTransactions(parsed.investmentTransactions);
          if (parsed.investmentBalance !== undefined) setInvestmentBalance(parsed.investmentBalance);
          if (parsed.settings) setSettings(parsed.settings);
          if (parsed.bankDeposits) setBankDeposits(parsed.bankDeposits);
        } catch (localError) {
          console.error("Error parsing local cached data", localError);
        }
      }

      // Then, fetch the latest data from Supabase in the background to update it!
      try {
        const [
          { data: trans },
          { data: bks },
          { data: bills },
          { data: gls },
          { data: invs },
          { data: invTrans }
        ] = await Promise.all([
          supabase.from('transactions').select('*').eq('user_id', userId),
          supabase.from('banks').select('*').eq('user_id', userId),
          supabase.from('fixed_bills').select('*').eq('user_id', userId),
          supabase.from('goals').select('*').eq('user_id', userId),
          supabase.from('investments').select('*').eq('user_id', userId),
          supabase.from('investment_wallet_transactions').select('*').eq('user_id', userId)
        ]);

        if (trans) setTransactions(trans.map((t: any) => ({ ...t, bankId: t.bank_id, categoryId: t.category_id })));
        if (bks) setBanks(bks);
        if (bills) {
          setFixedBills(bills.map((b: any) => {
            let name = b.name;
            let installments = undefined;
            let currentInstallment = undefined;
            if (name && name.includes('|||')) {
              const parts = name.split('|||');
              name = parts[0];
              installments = Number(parts[1]);
              currentInstallment = Number(parts[2]);
            }
            
            let parsedDueDate = b.due_date;
            if (parsedDueDate && parsedDueDate.includes('-')) {
              parsedDueDate = parseInt(parsedDueDate.split('-')[2], 10).toString();
            }

            return {
              ...b,
              name,
              dueDate: parsedDueDate || b.due_date,
              installments: installments || b.installments,
              currentInstallment: currentInstallment || b.current_installment
            };
          }));
        }
        if (gls) setGoals(gls.map((g: any) => ({ ...g, targetAmount: g.target_amount, currentAmount: g.current_amount })));
        if (invs) setInvestments(invs.map((i: any) => ({ ...i, investedAmount: i.invested_amount, expectedReturn: i.expected_return, actualReturn: i.actual_return })));
        if (invTrans) {
          setInvestmentTransactions(invTrans);
          let bal = 0;
          invTrans.forEach((t: any) => {
            if (t.type === 'deposit' || t.type === 'return') bal += t.amount;
            else if (t.type === 'withdrawal' || t.type === 'investment') bal -= t.amount;
          });
          setInvestmentBalance(bal);
        }

        const { data: userDbData } = await supabase.from('user_data').select('data').eq('user_id', userId).maybeSingle();
        if (userDbData && userDbData.data) {
          const parsed = userDbData.data;
          if (parsed.settings) setSettings(parsed.settings);
          if (parsed.bankDeposits) setBankDeposits(parsed.bankDeposits);
        }
      } catch (e) {
        console.warn("Supabase load error, using cached offline data", e);
      }
    };

    const loadData = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        if (currentSession?.user) {
          setIsAuthenticated(true);
          localStorage.setItem('plannerfy_is_authenticated', 'true');
          localStorage.setItem('plannerfy_current_user_id', currentSession.user.id);
          await loadUserData(currentSession.user.id);
        } else {
          // Fallback to local authentication check
          const isLocalAuth = localStorage.getItem('plannerfy_is_authenticated') === 'true';
          const localUserId = localStorage.getItem('plannerfy_current_user_id') || 'guest_user';
          if (isLocalAuth) {
            setIsAuthenticated(true);
            await loadUserData(localUserId);
          }
        }
      } catch (e) {
        // Handle offline auth check
        const isLocalAuth = localStorage.getItem('plannerfy_is_authenticated') === 'true';
        const localUserId = localStorage.getItem('plannerfy_current_user_id') || 'guest_user';
        if (isLocalAuth) {
          setIsAuthenticated(true);
          await loadUserData(localUserId);
        }
      }
      setDataLoaded(true);
    };
    loadData();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      setSession(currentSession);
      if (currentSession?.user) {
         setIsAuthenticated(true);
         localStorage.setItem('plannerfy_is_authenticated', 'true');
         localStorage.setItem('plannerfy_current_user_id', currentSession.user.id);
         // When user changes, load their specific data
         await loadUserData(currentSession.user.id);
         if (!settings.email) {
            setSettings(prev => ({ ...prev, email: currentSession.user.email || '' }));
         }
      } else {
         const isLocalAuth = localStorage.getItem('plannerfy_is_authenticated') === 'true';
         if (!isLocalAuth) {
           setIsAuthenticated(false);
           // Clear memory state
           setTransactions([]);
           setBanks([]);
           setFixedBills([]);
           setGoals([]);
           setInvestments([]);
           setInvestmentBalance(0);
           setInvestmentTransactions([]);
           setSettings(defaultSettings);
         }
      }
    });

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadData();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      authListener.subscription.unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Save on change
  useEffect(() => {
    const saveData = async () => {
      if (!dataLoaded) return;
      let currentUserId = 'guest_user';
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          currentUserId = session.user.id;
        } else {
          currentUserId = localStorage.getItem('plannerfy_current_user_id') || 'guest_user';
        }
      } catch (e) {
        currentUserId = localStorage.getItem('plannerfy_current_user_id') || 'guest_user';
      }

      const payload = {
        transactions,
        banks,
        fixedBills,
        goals,
        investments,
        investmentBalance,
        investmentTransactions,
        settings,
        bankDeposits
      };
      
      // Save to local storage for offline/fast access
      localStorage.setItem(`plannerfy_data_${currentUserId}`, JSON.stringify(payload));
      
      // Try online sync if we have a session
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { error } = await supabase.from('user_data').upsert({ user_id: session.user.id, data: payload }, { onConflict: 'user_id' });
          if (error) {
            console.error("Supabase save error:", error.message, error.details);
          }
        }
      } catch (e) {
        // Fail silently on offline sync issues
      }
    };
    saveData();
  }, [transactions, banks, fixedBills, goals, investments, investmentBalance, investmentTransactions, settings, bankDeposits, dataLoaded]);

  const login = async (email: string, pass: string) => {
    const { error, data } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) {
       console.error("Login Error:", error.message);
       throw error;
    }
    if (data?.session?.user) {
      localStorage.setItem('plannerfy_is_authenticated', 'true');
      localStorage.setItem('plannerfy_current_user_id', data.session.user.id);
    }
    return true;
  };

  const logout = async () => {
    localStorage.removeItem('plannerfy_is_authenticated');
    localStorage.removeItem('plannerfy_current_user_id');
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn("Could not sign out of Supabase online", e);
    }
    setIsAuthenticated(false);
  };

  const register = async (email: string, pass: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: { full_name: name, username: name }
      }
    });
    if (error) {
       console.error("Registration Error:", error.message);
       if (error.message.includes('rate limit')) {
           throw new Error("Muitos cadastros recentes. Por favor, tente novamente mais tarde.");
       }
       throw error;
    }
    
    if (!data.session) {
       return "Cadastro realizado com sucesso. Por favor, verifique sua caixa de entrada e confirme seu e-mail para poder acessar a plataforma!";
    }
  };

  const updateSettings = (s: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...s }));
  };

  const addInvestmentTransaction = async (t: Omit<InvestmentWalletTransaction, 'id'>) => {
    const newTx = { ...t, id: generateId() };
    setInvestmentTransactions(prev => [newTx, ...prev]);
    
    if (t.type === 'deposit' || t.type === 'return') {
      setInvestmentBalance(prev => prev + t.amount);
    } else if (t.type === 'withdrawal' || t.type === 'investment') {
      setInvestmentBalance(prev => prev - t.amount);
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('investment_wallet_transactions').insert({
        id: newTx.id,
        type: newTx.type,
        amount: newTx.amount,
        date: newTx.date,
        description: newTx.description,
        user_id: session.user.id
      });
    }
  };

  // Actions
  const addTransaction = async (t: Omit<Transaction, 'id'>) => {
    const newT = { ...t, id: generateId() };
    setTransactions(prev => [...prev, newT]);
    
    if (t.bankId) {
      setBanks(prev => prev.map(b => {
        if (b.id === t.bankId) {
          const change = t.type === 'income' ? t.amount : (t.type === 'expense' ? -t.amount : 0);
          return { ...b, balance: b.balance + change };
        }
        return b;
      }));
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('transactions').insert({
        id: newT.id, type: newT.type, description: newT.description, amount: newT.amount,
        date: newT.date, bank_id: newT.bankId, category_id: newT.categoryId, status: newT.status,
        user_id: session.user.id
      });
      if (t.bankId) {
        const bank = banks.find(b => b.id === t.bankId);
        if (bank) {
          const change = t.type === 'income' ? t.amount : (t.type === 'expense' ? -t.amount : 0);
          await supabase.from('banks').update({ balance: bank.balance + change }).eq('id', t.bankId);
        }
      }
    }
  };

  const updateTransaction = async (id: string, t: Partial<Transaction>) => {
    setTransactions(prev => prev.map(item => item.id === id ? { ...item, ...t } : item));
    const updatePayload: any = {};
    if (t.type !== undefined) updatePayload.type = t.type;
    if (t.description !== undefined) updatePayload.description = t.description;
    if (t.amount !== undefined) updatePayload.amount = t.amount;
    if (t.date !== undefined) updatePayload.date = t.date;
    if (t.bankId !== undefined) updatePayload.bank_id = t.bankId;
    if (t.categoryId !== undefined) updatePayload.category_id = t.categoryId;
    if (t.status !== undefined) updatePayload.status = t.status;
    await supabase.from('transactions').update(updatePayload).eq('id', id);
  };

  const deleteTransaction = async (id: string) => {
    const t = transactions.find(tx => tx.id === id);
    if (t && t.bankId) {
      setBanks(prev => prev.map(b => {
        if (b.id === t.bankId) {
          const change = t.type === 'income' ? -t.amount : (t.type === 'expense' ? t.amount : 0);
          return { ...b, balance: b.balance + change };
        }
        return b;
      }));
    }
    setTransactions(prev => prev.filter(item => item.id !== id));
    await supabase.from('transactions').delete().eq('id', id);
    if (t && t.bankId) {
       const bank = banks.find(b => b.id === t.bankId);
       if (bank) {
          const change = t.type === 'income' ? -t.amount : (t.type === 'expense' ? t.amount : 0);
          await supabase.from('banks').update({ balance: bank.balance + change }).eq('id', t.bankId);
       }
    }
  };

  const addBank = async (b: Omit<Bank, 'id'>) => {
    const newB = { ...b, id: generateId() };
    setBanks(prev => [...prev, newB]);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('banks').insert({
        id: newB.id,
        name: newB.name,
        balance: newB.balance,
        type: newB.type,
        user_id: session.user.id
      });
    }
  };
  const updateBank = async (id: string, b: Partial<Bank>) => {
    setBanks(prev => prev.map(item => item.id === id ? { ...item, ...b } : item));
    const payload: any = {};
    if (b.name !== undefined) payload.name = b.name;
    if (b.balance !== undefined) payload.balance = b.balance;
    if (b.type !== undefined) payload.type = b.type;
    await supabase.from('banks').update(payload).eq('id', id);
  };
  const deleteBank = async (id: string) => {
    setBanks(prev => prev.filter(item => item.id !== id));
    await supabase.from('banks').delete().eq('id', id);
  };

  const depositBalance = async (bankId: string, amount: number, date: string, description: string) => {
    const bank = banks.find(b => b.id === bankId);
    if (!bank) return;

    const newDeposit: BankDeposit = {
      id: generateId(),
      bankId,
      bankName: bank.name,
      amount,
      date,
      description: description || 'Depósito Manual'
    };

    setBankDeposits(prev => [newDeposit, ...prev]);

    // Update the bank balance locally
    setBanks(prev => prev.map(b => {
      if (b.id === bankId) {
        return { ...b, balance: b.balance + amount };
      }
      return b;
    }));

    // Update bank balance in Supabase
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('banks').update({ balance: bank.balance + amount }).eq('id', bankId);
    }
  };

  const deleteBankDeposit = async (id: string) => {
    const deposit = bankDeposits.find(d => d.id === id);
    if (!deposit) return;

    setBankDeposits(prev => prev.filter(d => d.id !== id));

    const bank = banks.find(b => b.id === deposit.bankId);
    if (bank) {
      setBanks(prev => prev.map(b => {
        if (b.id === deposit.bankId) {
          return { ...b, balance: b.balance - deposit.amount };
        }
        return b;
      }));

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await supabase.from('banks').update({ balance: bank.balance - deposit.amount }).eq('id', deposit.bankId);
      }
    }
  };

  const addFixedBill = async (fb: Omit<FixedBill, 'id'>) => {
    const newFb = { ...fb, id: generateId() };
    setFixedBills(prev => [...prev, newFb]);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const dbName = newFb.installments ? `${newFb.name}|||${newFb.installments}|||${newFb.currentInstallment || 1}` : newFb.name;
      const day = String(newFb.dueDate).padStart(2, '0');
      const dummyDate = `2000-01-${day}`;
      const { error } = await supabase.from('fixed_bills').insert({
        id: newFb.id,
        name: dbName,
        amount: newFb.amount,
        due_date: dummyDate,
        status: newFb.status,
        user_id: session.user.id
      });
      if (error) console.log('Error inserting fixed bill:', error);
    }
  };
  const updateFixedBill = async (id: string, fb: Partial<FixedBill>) => {
    setFixedBills(prev => {
      const next = prev.map(item => item.id === id ? { ...item, ...fb } : item);
      const updatedFb = next.find(item => item.id === id);
      if (updatedFb) {
        const updatePayload: any = {};
        updatePayload.name = updatedFb.installments ? `${updatedFb.name}|||${updatedFb.installments}|||${updatedFb.currentInstallment || 1}` : updatedFb.name;
        if (fb.amount !== undefined) updatePayload.amount = fb.amount;
        if (fb.status !== undefined) updatePayload.status = fb.status;
        if (fb.dueDate !== undefined) {
          const day = String(fb.dueDate).padStart(2, '0');
          updatePayload.due_date = `2000-01-${day}`;
        }
        supabase.from('fixed_bills').update(updatePayload).eq('id', id).then(({error}) => {
          if (error) console.log('Error updating fixed bill:', error);
        });
      }
      return next;
    });
  };
  const deleteFixedBill = async (id: string) => {
    setFixedBills(prev => prev.filter(item => item.id !== id));
    await supabase.from('fixed_bills').delete().eq('id', id);
  };

  const addGoal = async (g: Omit<Goal, 'id'>) => {
    const newG = { ...g, id: generateId() };
    setGoals(prev => [...prev, newG]);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('goals').insert({
        id: newG.id,
        name: newG.name,
        target_amount: newG.targetAmount,
        current_amount: newG.currentAmount,
        deadline: newG.deadline,
        user_id: session.user.id
      });
    }
  };
  const updateGoal = async (id: string, g: Partial<Goal>) => {
    setGoals(prev => prev.map(item => item.id === id ? { ...item, ...g } : item));
    const updatePayload: any = {};
    if (g.name !== undefined) updatePayload.name = g.name;
    if (g.deadline !== undefined) updatePayload.deadline = g.deadline;
    if (g.targetAmount !== undefined) updatePayload.target_amount = g.targetAmount;
    if (g.currentAmount !== undefined) updatePayload.current_amount = g.currentAmount;
    await supabase.from('goals').update(updatePayload).eq('id', id);
  };
  const deleteGoal = async (id: string) => {
    setGoals(prev => prev.filter(item => item.id !== id));
    await supabase.from('goals').delete().eq('id', id);
  };

  const addInvestment = async (inv: Omit<Investment, 'id'>) => {
    const newInv = { ...inv, id: generateId() };
    setInvestments(prev => [...prev, newInv]);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await supabase.from('investments').insert({
        id: newInv.id,
        name: newInv.name,
        invested_amount: newInv.investedAmount,
        expected_return: newInv.expectedReturn,
        actual_return: newInv.actualReturn,
        notes: newInv.notes,
        date: newInv.date,
        user_id: session.user.id
      });
    }
  };
  const updateInvestment = async (id: string, inv: Partial<Investment>) => {
    setInvestments(prev => prev.map(item => item.id === id ? { ...item, ...inv } : item));
    const updatePayload: any = {};
    if (inv.name !== undefined) updatePayload.name = inv.name;
    if (inv.notes !== undefined) updatePayload.notes = inv.notes;
    if (inv.date !== undefined) updatePayload.date = inv.date;
    if (inv.investedAmount !== undefined) updatePayload.invested_amount = inv.investedAmount;
    if (inv.expectedReturn !== undefined) updatePayload.expected_return = inv.expectedReturn;
    if (inv.actualReturn !== undefined) updatePayload.actual_return = inv.actualReturn;
    await supabase.from('investments').update(updatePayload).eq('id', id);
  };
  const deleteInvestment = async (id: string) => {
    setInvestments(prev => prev.filter(item => item.id !== id));
    await supabase.from('investments').delete().eq('id', id);
  };

  return (
    <FinanceContext.Provider value={{
      dataLoaded,
      session,
      transactions, banks, fixedBills, goals, investments,
      settings, isAuthenticated,
      addTransaction, updateTransaction, deleteTransaction,
      addBank, updateBank, deleteBank,
      addFixedBill, updateFixedBill, deleteFixedBill,
      addGoal, updateGoal, deleteGoal,
      addInvestment, updateInvestment, deleteInvestment,
      investmentBalance, investmentTransactions, addInvestmentTransaction,
      isTransactionModalOpen, setIsTransactionModalOpen,
      updateSettings, login, logout, register,
      bankDeposits, depositBalance, deleteBankDeposit
    }}>
      {children}
    </FinanceContext.Provider>
  );
};
