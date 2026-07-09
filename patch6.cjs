const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// remove the middle import
content = content.replace("import { useLocation } from 'react-router-dom';", "");

// make sure useLocation is in the top imports
if (!content.match(/import\s*\{[^}]*useLocation[^}]*\}\s*from\s*'react-router-dom'/)) {
  content = content.replace(
    /import\s*\{\s*BrowserRouter\s*as\s*Router,\s*Routes,\s*Route,\s*Link,\s*useNavigate\s*\}\s*from\s*'react-router-dom';/,
    "import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';"
  );
}

fs.writeFileSync('src/App.tsx', content);
