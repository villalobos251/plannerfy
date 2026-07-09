const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const fabComponent = `
import { useLocation } from 'react-router-dom';

function FloatingActionButton() {
  const { setIsTransactionModalOpen } = useFinance();
  const location = useLocation();
  const isDashboard = location.pathname === '/';

  return (
    <button 
      onClick={() => setIsTransactionModalOpen(true)}
      className={"md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-14 h-14 bg-teal-500 text-slate-900 rounded-full shadow-lg shadow-teal-500/30 flex items-center justify-center z-30 hover:bg-teal-400 transition-transform active:scale-95 " + (isDashboard ? "animate-subtle-pulse" : "")}
    >
      <Plus size={28} strokeWidth={2.5} />
    </button>
  );
}
`;

// Insert the component definition before MainApp
if (!content.includes('function FloatingActionButton()')) {
  content = content.replace('function MainApp() {', fabComponent + '\nfunction MainApp() {');
}

// Add useLocation to imports
if (!content.includes('useLocation')) {
  content = content.replace("import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';", "import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';");
}

// Replace the old button with the new component
const buttonRegex = /\{\/\* Floating Action Button for Mobile \*\/\}\s*<button[\s\S]*?<\/button>/;
content = content.replace(buttonRegex, '{/* Floating Action Button for Mobile */}\n        <FloatingActionButton />');

fs.writeFileSync('src/App.tsx', content);

let cssContent = fs.readFileSync('src/index.css', 'utf8');
if (!cssContent.includes('animate-subtle-pulse')) {
  cssContent += `
@keyframes subtle-pulse {
  0%, 100% { transform: translateX(-50%) scale(1); box-shadow: 0 0 0 0 rgba(20, 184, 166, 0.4); }
  50% { transform: translateX(-50%) scale(1.05); box-shadow: 0 0 0 10px rgba(20, 184, 166, 0); }
}

.animate-subtle-pulse {
  animation: subtle-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
`;
  fs.writeFileSync('src/index.css', cssContent);
}

