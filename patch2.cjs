const fs = require('fs');
let content = fs.readFileSync('src/pages/Metas.tsx', 'utf8');

content = content.replace(
  "        updateGoal(goal.id, { ",
  `        if (fundBankId) {
          addTransaction({
            type: 'expense',
            description: \`Aporte na Meta: \${goal.name}\`,
            amount: finalFund,
            date: new Date().toISOString().split('T')[0],
            bankId: fundBankId,
            categoryId: 'metas',
            status: 'paid'
          });
        }
        updateGoal(goal.id, { `
);

content = content.replace(
  "                  <button type=\"button\" onClick={() => { setAddingFundsId(null); setFundAmount(''); }} className=\"px-4 py-2 text-slate-400 hover:text-slate-200 font-medium\">Cancelar</button>",
  `                  <button type="button" onClick={() => { setAddingFundsId(null); setFundAmount(''); setFundBankId(''); }} className="px-4 py-2 text-slate-400 hover:text-slate-200 font-medium">Cancelar</button>`
);

content = content.replace(
  "    setAddingFundsId(null);\n    setFundAmount('');\n  };",
  "    setAddingFundsId(null);\n    setFundAmount('');\n    setFundBankId('');\n  };"
);

// Add the bank select to the form
const inputHtml = `              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Valor do Aporte (R$)
                </label>
                <input autoFocus required type="text" inputMode="decimal" value={fundAmount} onChange={e => {
                  const val = e.target.value.replace(/[^0-9.,]/g, '');
                  setFundAmount(val)
                }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-2xl text-slate-100 outline-none focus:border-teal-400" placeholder="0,00" />
              </div>`;

const newInputHtml = `              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Valor do Aporte (R$)
                </label>
                <input autoFocus required type="text" inputMode="decimal" value={fundAmount} onChange={e => {
                  const val = e.target.value.replace(/[^0-9.,]/g, '');
                  setFundAmount(val)
                }} className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-2xl text-slate-100 outline-none focus:border-teal-400" placeholder="0,00" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Conta para Saída</label>
                <select 
                  required
                  value={fundBankId}
                  onChange={e => setFundBankId(e.target.value)}
                  className="w-full bg-[#181d2f] border border-slate-700/50 rounded-lg p-3 text-slate-200 outline-none focus:border-teal-400"
                >
                  <option value="" disabled>Selecione a conta</option>
                  {banks.map(b => <option key={b.id} value={b.id}>{b.name} (R$ {b.balance.toFixed(2)})</option>)}
                </select>
              </div>`;

content = content.replace(inputHtml, newInputHtml);

fs.writeFileSync('src/pages/Metas.tsx', content);
