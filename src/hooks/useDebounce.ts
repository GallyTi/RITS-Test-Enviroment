// src/hooks/useDebounce.ts
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Nastavíme timeout, ktorý aktualizuje hodnotu po uplynutí 'delay'
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Toto je kľúčové: zrušíme predchádzajúci timeout pri každej zmene hodnoty
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // Spustí sa znova, len ak sa zmení hodnota alebo oneskorenie

  return debouncedValue;
}