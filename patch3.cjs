const fs = require('fs');
let content = fs.readFileSync('src/pages/Investir.tsx', 'utf8');

content = content.replace(
  "const { investments, addInvestment, updateInvestment, deleteInvestment, investmentBalance, investmentTransactions, addInvestmentTransaction } = useFinance();",
  "const { investments, banks, addInvestment, updateInvestment, deleteInvestment, investmentBalance, investmentTransactions, addInvestmentTransaction, addTransaction } = useFinance();"
);

content = content.replace(
  "  const [walletAmount, setWalletAmount] = useState('');",
  `  const [walletAmount, setWalletAmount] = useState('');
  const [walletBankId, setWalletBankId] = useState('');

  React.useEffect(() => {
    if (walletModalType && !walletBankId && banks.length > 0) {
      setWalletBankId(banks[0].id);
    }
  }, [walletModalType, banks, walletBankId]);`
);

content = content.replace(
  "    setWalletModalType(null);",
  `    if (walletBankId) {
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
    setWalletBankId('');`
);

content = content.replace(
  "              <button type=\"button\" onClick={() => setWalletModalType(null)} className=\"text-slate-400 hover:text-slate-200\">",
  "              <button type=\"button\" onClick={() => { setWalletModalType(null); setWalletAmount(''); setWalletBankId(''); }} className=\"text-slate-400 hover:text-slate-200\">"
);

// Add the bank select to the wallet modal
const walletInputHtml = `              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Valor da {walletModalType === 'deposit' ? 'Entrada' : 'Retirada'} (R$)
                </label>
                <input autoFocus required type="text" inputMode="decimal" value={walletAmount} onChange={e => {
                  const val = e.target.value.replace(/[^0-9.,]/g, '');
                  setWalletAmount(val)
                }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-2xl text-slate-100 outline-none focus:border-teal-400" placeholder="0,00" />
              </div>`;

const newWalletInputHtml = `              <div>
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
              </div>`;

content = content.replace(walletInputHtml, newWalletInputHtml);

fs.writeFileSync('src/pages/Investir.tsx', content);
