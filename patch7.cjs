const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const fabComponentRegex = /function FloatingActionButton\(\) \{[\s\S]*?return \([\s\S]*?\);\n\}/;

const newFabComponent = `function FloatingActionButton() {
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
}`;

content = content.replace(fabComponentRegex, newFabComponent);
fs.writeFileSync('src/App.tsx', content);

let cssContent = fs.readFileSync('src/index.css', 'utf8');
cssContent = cssContent.replace(
  /transform: translateX\(-50%\) scale\(1\)/g,
  'transform: scale(1)'
);
cssContent = cssContent.replace(
  /transform: translateX\(-50%\) scale\(1\.05\)/g,
  'transform: scale(1.05)'
);
fs.writeFileSync('src/index.css', cssContent);

