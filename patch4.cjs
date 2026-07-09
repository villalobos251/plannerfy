const fs = require('fs');
let content = fs.readFileSync('src/pages/Metas.tsx', 'utf8');

const regex = /addGoal\(\{([^}]+)\}\);/;
const match = content.match(regex);
if (match) {
  content = content.replace(regex, `addGoal({$1});
      if (finalCurrent > 0 && banks.length > 0) {
        addTransaction({
          type: 'expense',
          description: \`Aporte Inicial na Meta: \${formData.name}\`,
          amount: finalCurrent,
          date: new Date().toISOString().split('T')[0],
          bankId: banks[0].id,
          categoryId: 'metas',
          status: 'paid'
        });
      }`);
}
fs.writeFileSync('src/pages/Metas.tsx', content);
