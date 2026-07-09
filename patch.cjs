const fs = require('fs');
let content = fs.readFileSync('src/pages/Metas.tsx', 'utf8');

content = content.replace(
  "  const { goals, addGoal, updateGoal, deleteGoal } = useFinance();",
  "  const { goals, banks, addGoal, updateGoal, deleteGoal, addTransaction } = useFinance();"
);

content = content.replace(
  "  const [fundAmount, setFundAmount] = useState('');",
  `  const [fundAmount, setFundAmount] = useState('');
  const [fundBankId, setFundBankId] = useState('');

  React.useEffect(() => {
    if (addingFundsId && !fundBankId && banks.length > 0) {
      setFundBankId(banks[0].id);
    }
  }, [addingFundsId, banks, fundBankId]);`
);

fs.writeFileSync('src/pages/Metas.tsx', content);
