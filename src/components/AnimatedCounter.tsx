import React, { useEffect, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  duration?: number; // duration in ms
  format?: 'currency' | 'number' | 'percent';
}

export function AnimatedCounter({ value, duration = 1200, format = 'currency' }: AnimatedCounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = 0;
    const endValue = value;

    // If value is 0, set to 0 and finish
    if (value === 0) {
      setCount(0);
      return;
    }

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing: easeOutCubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      
      const current = startValue + easeProgress * (endValue - startValue);
      setCount(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(endValue);
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [value, duration]);

  if (format === 'currency') {
    return (
      <span>
        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(count)}
      </span>
    );
  }

  if (format === 'percent') {
    return (
      <span>
        {new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(count / 100)}
      </span>
    );
  }

  return (
    <span>
      {new Intl.NumberFormat('pt-BR').format(Math.round(count))}
    </span>
  );
}
