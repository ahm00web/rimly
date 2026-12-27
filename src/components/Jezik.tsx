import { createContext, useContext, useEffect, useState } from 'react';
import { prevodilac } from '@/lib/prevod';

const Jezik = createContext({ jezik: 'bs', setJezik: (_jezik: string) => {} });

// Stoji oko cijele aplikacije, da svaka komponenta zna koji je jezik izabran. Izbor pamti browser.
export function JezikStranice({ children }: { children: React.ReactNode }) {
  const [jezik, setJezik] = useState(localStorage.getItem('jezik') ?? 'bs');

  useEffect(() => {
    localStorage.setItem('jezik', jezik);
    document.documentElement.lang = jezik;
  }, [jezik]);

  return <Jezik value={{ jezik, setJezik }}>{children}</Jezik>;
}

export const useJezik = () => useContext(Jezik);

// const t = useT(), pa je t('Gume') na engleskom 'Tyres'
export function useT() {
  return prevodilac(useJezik().jezik);
}

// 2026-12-27 -> 27. 12. 2026.
export function useDatum() {
  const { jezik } = useJezik();
  return (datum: string) => {
    const [godina, mjesec, dan] = datum.split('-').map(Number);
    return jezik === 'en' ? `${dan}/${mjesec}/${godina}` : `${dan}. ${mjesec}. ${godina}.`;
  };
}
