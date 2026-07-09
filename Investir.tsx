@import "tailwindcss";

@keyframes subtle-pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(20, 184, 166, 0.4); }
  50% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(20, 184, 166, 0); }
}

.animate-subtle-pulse {
  animation: subtle-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
