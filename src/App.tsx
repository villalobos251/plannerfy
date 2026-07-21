import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Landmark, 
  FileText, 
  Target, 
  TrendingUp, 
  History, 
  Plus,
  Bell,
  UserCircle2,
  X,
  Settings,
  Lock,
  Menu,
  MessageCircleHeart
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import ImageEditor from './pages/ImageEditor';
import Bancos from './pages/Bancos';
import ContasFixas from './pages/ContasFixas';
import Metas from './pages/Metas';
import DRE from './pages/DRE';
import Investir from './pages/Investir';
import Historico from './pages/Historico';
import Configuracoes from './pages/Configuracoes';
import Login from './pages/Login';
import { useFinance, TransactionType } from './contexts/FinanceContext';

function Sidebar({ isMobile, onClose }: { isMobile?: boolean, onClose?: () => void }) {
  const location = useLocation();
  const path = location.pathname;
  const { setIsTransactionModalOpen, settings, logout } = useFinance();

  const menuItems = [
    { name: 'Dashboard', icon: Home, path: '/' },
    { name: 'Bancos', icon: Landmark, path: '/bancos' },
    { name: 'Contas Fixas', icon: FileText, path: '/contas-fixas' },
    { name: 'Metas', icon: Target, path: '/metas' },
    { name: 'DRE', icon: FileText, path: '/dre' },
    { name: 'Investir', icon: TrendingUp, path: '/investir' },
    { name: 'Histórico', icon: History, path: '/historico' },
    { name: 'Configurações', icon: Settings, path: '/configuracoes' },
  ];

  const handleNavClick = () => {
    if (isMobile && onClose) {
      onClose();
    }
  };

  return (
    <div className={`w-64 bg-[#181d2f] text-slate-300 flex flex-col border-r border-slate-700/50 flex-shrink-0 relative overflow-hidden ${isMobile ? 'h-full shadow-2xl' : ''}`}>
      {/* Logo */}
      <div className="p-6 flex justify-between items-center">
        <Link 
          to="/" 
          onClick={handleNavClick}
          className="text-xl font-bold font-sans flex items-center gap-3 text-teal-400 hover:text-teal-300 transition-colors"
        >
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-lg">$</span>
          </div>
          Plannerfy
        </Link>
        {isMobile && onClose && (
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-200">
            <X size={20} />
          </button>
        )}
      </div>

      {/* User Profile Mini */}
      <div className="px-4 mb-6">
        <Link to="/configuracoes" onClick={handleNavClick} className="flex items-center gap-3 bg-[#20263a] p-3 rounded-xl border border-slate-700/50 cursor-pointer hover:bg-[#252b40] transition-colors">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-teal-400 overflow-hidden">
             {settings.avatarUrl ? (
               <img src={settings.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
             ) : (
               <UserCircle2 size={20} />
             )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{settings.username}</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto pb-24">
        {menuItems.map((item) => {
          const isActive = path === item.path || (item.name === 'DRE' && path === '/dre'); // Example logic
          return (
            <Link 
              key={item.name}
              to={item.path} 
              onClick={handleNavClick}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium ${
                isActive 
                  ? 'bg-[#252b40] text-teal-400 border border-slate-700/50 shadow-sm' 
                  : 'hover:bg-[#20263a] text-slate-400 hover:text-slate-200'
              }`}
            >
              <item.icon size={18} className={isActive ? "text-teal-400" : "text-slate-500"} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Area: New Transaction + Logout */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-[#181d2f] border-t border-slate-700/50 space-y-3">
        <button onClick={() => { setIsTransactionModalOpen(true); handleNavClick(); }} className="w-full hidden md:flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-400 text-[#0f172a] font-semibold py-3 px-4 rounded-xl transition-colors shadow-lg shadow-teal-500/20">
          <Plus size={20} strokeWidth={2.5} />
          Nova Transação
        </button>
        
        <button onClick={logout} className="w-full flex items-center justify-center gap-2 bg-[#20263a] hover:bg-slate-800 text-slate-400 hover:text-red-400 font-medium py-3 px-4 rounded-xl transition-colors border border-slate-700/50">
          <Lock size={16} />
          Sair
        </button>
      </div>
    </div>
  );
}

function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { settings } = useFinance();
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasNew, setHasNew] = useState(true);
  const location = useLocation();

  const getTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/bancos': return 'Bancos';
      case '/contas-fixas': return 'Contas Fixas';
      case '/metas': return 'Metas';
      case '/dre': return 'DRE';
      case '/investir': return 'Investir';
      case '/historico': return 'Histórico';
      case '/configuracoes': return 'Configurações';
      default: return 'Financeiro';
    }
  };

  const messageOfTheDay = useMemo(() => {
    const messages = [
      "Quem controla o dinheiro hoje conquista a liberdade amanhã.",
      "Cada real economizado é um passo a mais rumo aos seus sonhos.",
      "Riqueza não é quanto você ganha, mas quanto consegue preservar e fazer crescer.",
      "Pequenas escolhas financeiras inteligentes feitas todos os dias criam grandes resultados no futuro.",
      "Não trabalhe apenas pelo dinheiro; faça o dinheiro trabalhar por você.",
      "Seu futuro financeiro depende das decisões que você toma hoje.",
      "Antes de comprar por impulso, pergunte-se: isso me aproxima ou me afasta dos meus objetivos?",
      "Disciplina financeira vale mais do que um salário alto sem planejamento.",
      "Todo grande patrimônio começou com uma decisão de cuidar melhor do próprio dinheiro.",
      "Investir em conhecimento financeiro é um dos investimentos com maior retorno para a vida.",
      "Cada centavo tem um destino. Decida você para onde ele vai, antes que ele desapareça.",
      "A liberdade financeira nasce do hábito de planejar, economizar e investir com consistência.",
      "O sucesso financeiro não acontece por sorte, mas por disciplina e constância.",
      "Não importa o tamanho da sua renda. O importante é aprender a administrá-la com sabedoria.",
      "Quem tem controle sobre suas finanças dorme mais tranquilo e vive com mais segurança.",
      "Poupar hoje é agradecer a si mesmo no futuro.",
      "Grandes sonhos precisam de um grande planejamento financeiro para se tornarem realidade.",
      "A melhor hora para organizar sua vida financeira foi ontem. A segunda melhor é hoje.",
      "Dinheiro é uma ferramenta. Quando bem administrado, ele abre portas para oportunidades e realizações.",
      "Comece com o que você tem, seja consistente e veja seu patrimônio crescer um passo de cada vez."
    ];
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    return messages[dayOfYear % messages.length];
  }, []);

  const [notifications, setNotifications] = useState(() => {
    const today = new Date().toDateString();
    const dismissedToday = localStorage.getItem('motivational_dismissed') === today;
    if (dismissedToday) {
      return [];
    }
    return [
      { id: 'motivational', title: 'Mensagem Motivacional', text: messageOfTheDay, time: 'Hoje' }
    ];
  });

  const { fixedBills, banks, addTransaction } = useFinance();

  useEffect(() => {
    const currentDay = new Date().getDate().toString();
    const dueBills = fixedBills.filter(b => b.status === 'pending' && b.dueDate === currentDay);
    
    setNotifications(prev => {
      let updated = [...prev];
      dueBills.forEach(bill => {
        const notifId = `due-${bill.id}`;
        if (!updated.find(n => n.id === notifId)) {
          updated.unshift({
            id: notifId,
            title: 'Vencimento Hoje!',
            text: `A conta "${bill.name}" vence hoje. Não esqueça de pagar!`,
            time: 'Hoje'
          });
        }
      });
      return updated;
    });
  }, [fixedBills]);

  const removeNotification = (id: string) => {
    if (id === 'motivational') {
      localStorage.setItem('motivational_dismissed', new Date().toDateString());
    }
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-8 bg-[#1f263c] border-b border-slate-700/50 relative z-30">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="md:hidden p-2 text-slate-400 hover:text-slate-200 transition-colors">
          <Menu size={24} />
        </button>
        <h2 className="text-lg font-medium text-slate-100 hidden sm:block">{getTitle()}</h2>
      </div>
      
      <div className="flex items-center gap-4 md:gap-6">
        <div className="relative">
          <button 
            onClick={() => { setShowNotifications(!showNotifications); setHasNew(false); }}
            className={`relative transition-colors ${showNotifications ? 'text-teal-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Bell size={20} />
            {notifications.length > 0 && hasNew && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-[#1f263c] rounded-full text-[9px] flex items-center justify-center text-white font-bold">
                {notifications.length}
              </span>
            )}
          </button>
          
          {showNotifications && (
            <div className="absolute -right-12 sm:right-0 mt-4 w-[85vw] sm:w-80 max-w-[320px] bg-[#20263a] border border-slate-700/50 rounded-2xl shadow-xl shadow-black/50 overflow-hidden z-50">
              <div className="p-4 border-b border-slate-700/50 bg-[#1f263c]">
                <h3 className="font-bold text-slate-100 flex items-center gap-2">
                  <MessageCircleHeart size={18} className="text-pink-400" />
                  Notificações
                </h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-sm">
                    Nenhuma notificação nova.
                  </div>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className="p-4 border-b border-slate-700/50 hover:bg-[#252b40] transition-colors relative group">
                      <button onClick={() => removeNotification(n.id)} className="absolute top-4 right-4 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={16} />
                      </button>
                      <p className="text-xs font-semibold text-teal-400 mb-1 pr-6">{n.title}</p>
                      <p className="text-sm text-slate-200 leading-relaxed break-words whitespace-pre-wrap">"{n.text}"</p>
                      <p className="text-xs text-slate-500 mt-2 text-right">{n.time}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        
        <Link to="/configuracoes" className="flex items-center gap-2 text-sm text-slate-300 hover:text-slate-100 transition-colors z-20">
          <div className="w-8 h-8 md:w-6 md:h-6 rounded-full bg-slate-700 flex items-center justify-center text-teal-400 overflow-hidden">
             {settings.avatarUrl ? (
               <img src={settings.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
             ) : (
               <UserCircle2 size={16} />
             )}
          </div>
          <span className="hidden sm:inline font-medium">{settings.username}</span>
        </Link>
      </div>
    </header>
  );
}

function TransactionModal() {
  const { isTransactionModalOpen, setIsTransactionModalOpen, addTransaction, banks } = useFinance();
  const [formData, setFormData] = useState({
    type: 'expense' as TransactionType,
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    bankId: banks.length > 0 ? banks[0].id : '',
    categoryId: 'geral'
  });

  useEffect(() => {
    if (!formData.bankId && banks.length > 0) {
      setFormData(prev => ({ ...prev, bankId: banks[0].id }));
    }
  }, [banks, formData.bankId]);

  if (!isTransactionModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.bankId && banks.length > 0) return; // Need a bank selected if banks exist
    
    const parsedAmount = Number(formData.amount.toString().replace(/\./g, '').replace(',', '.'));

    addTransaction({
      type: formData.type,
      description: formData.description,
      amount: isNaN(parsedAmount) ? 0 : parsedAmount,
      date: formData.date,
      bankId: formData.bankId,
      categoryId: formData.categoryId,
      status: 'paid'
    });
    
    setIsTransactionModalOpen(false);
    setFormData({
      type: 'expense',
      description: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      bankId: banks.length > 0 ? banks[0].id : '',
      categoryId: 'geral'
    });
  };

  return (
    <div className="fixed inset-0 bg-[#0f172a]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#1f263c] border border-slate-700/50 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-slate-700/50">
          <h3 className="text-xl font-bold text-slate-100">Nova Transação</h3>
          <button onClick={() => setIsTransactionModalOpen(false)} className="text-slate-400 hover:text-slate-200">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex bg-[#181d2f] p-1 rounded-xl">
            <button 
              type="button"
              onClick={() => setFormData({...formData, type: 'expense'})}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${formData.type === 'expense' ? 'bg-red-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Despesa
            </button>
            <button 
              type="button"
              onClick={() => setFormData({...formData, type: 'income'})}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${formData.type === 'income' ? 'bg-teal-500 text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Receita
            </button>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Valor (R$)</label>
            <input 
              required
              type="text"
              inputMode="decimal"
              value={formData.amount}
              onChange={e => {
                // Allow only numbers and comma/dot
                const val = e.target.value.replace(/[^0-9.,]/g, '');
                setFormData({...formData, amount: val});
              }}
              className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-2xl text-slate-100 outline-none focus:border-teal-400"
              placeholder="0,00"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Descrição</label>
            <input 
              required
              type="text"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-slate-200 outline-none focus:border-teal-400"
              placeholder="Ex: Supermercado"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Data</label>
              <input 
                required
                type="date"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
                className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Categoria</label>
              <select 
                value={formData.categoryId}
                onChange={e => setFormData({...formData, categoryId: e.target.value})}
                className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-2.5 text-slate-200 outline-none focus:border-teal-400"
              >
                <option value="geral">Geral</option>
                {formData.type === 'expense' && (
                  <>
                    <option value="supermercado">Supermercado</option>
                    <option value="investimentos">Investimentos</option>
                    <option value="transporte">Transporte</option>
                    <option value="contas_fixas">Contas Fixas</option>
                    <option value="alimentacao">Alimentação</option>
                    <option value="lazer">Lazer</option>
                  </>
                )}
                {formData.type === 'income' && (
                  <>
                    <option value="salario">Salário</option>
                    <option value="rendimentos">Rendimentos</option>
                    <option value="vendas">Vendas</option>
                    <option value="servicos">Serviços</option>
                  </>
                )}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Conta/Banco</label>
            <select 
              required
              value={formData.bankId}
              onChange={e => setFormData({...formData, bankId: e.target.value})}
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
              {banks.length === 0 ? 'Cadastre um banco primeiro' : 'Salvar Transação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}




function FloatingActionButton() {
  const { setIsTransactionModalOpen } = useFinance();
  const location = useLocation();
  const isDashboard = location.pathname === '/';

  return (
    <div className="md:hidden fixed bottom-6 left-0 right-0 flex justify-center z-30 pointer-events-none">
      <button 
        onClick={() => setIsTransactionModalOpen(true)}
        className={"pointer-events-auto w-14 h-14 bg-teal-500 text-slate-900 rounded-full shadow-lg shadow-teal-500/30 flex items-center justify-center hover:bg-teal-400 transition-transform active:scale-95 " + (isDashboard ? "animate-subtle-pulse" : "")}
      >
        <Plus size={28} strokeWidth={2.5} />
      </button>
    </div>
  );
}

function MainApp() {
  const { dataLoaded, isAuthenticated, setIsTransactionModalOpen } = useFinance();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!dataLoaded) {
    return (
      <div className="min-h-screen bg-[#181d2f] flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 bg-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-500/20 mb-6 animate-bounce">
          <span className="text-white text-4xl font-bold font-sans">$</span>
        </div>
        <div className="text-teal-400 font-sans text-sm tracking-wide animate-pulse">Carregando Plannerfy...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Router>
      <TransactionModal />
      <div className="flex h-screen bg-[#1f263c] text-slate-200 overflow-hidden font-sans">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex">
          <Sidebar />
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 bg-[#0f172a]/80 backdrop-blur-sm z-40 flex">
             <Sidebar isMobile onClose={() => setIsMobileMenuOpen(false)} />
             <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)}></div>
          </div>
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <Header onMenuClick={() => setIsMobileMenuOpen(true)} />
          <main className="flex-1 overflow-auto relative">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/bancos" element={<Bancos />} />
              <Route path="/contas-fixas" element={<ContasFixas />} />
              <Route path="/metas" element={<Metas />} />
              <Route path="/dre" element={<DRE />} />
              <Route path="/investir" element={<Investir />} />
              <Route path="/historico" element={<Historico />} />
              <Route path="/configuracoes" element={<Configuracoes />} />
              {/* Image Editor Route in case it's still needed, but not in Sidebar anymore */}
              <Route path="/image-editor" element={<ImageEditor />} />
            </Routes>
          </main>
        </div>
        
        {/* Floating Action Button for Mobile */}
        <FloatingActionButton />
      </div>
    </Router>
  );
}

export default function App() {
  return <MainApp />;
}
