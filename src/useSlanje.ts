import { useState } from 'react';

// Posalje formu i vrati poruku o gresci. Ako server javi gresku, sve upisano ostane u formi.
export default function useSlanje(akcija: (forma: FormData) => Promise<string>, uspjeh?: () => void) {
  const [poruka, setPoruka] = useState('');
  const [ceka, setCeka] = useState(false);

  async function naSlanje(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const forma = new FormData(e.currentTarget);
    setCeka(true); // dugme se ugasi, da dupli klik ne posalje dva puta
    const odgovor = await akcija(forma);
    setCeka(false);
    setPoruka(odgovor);
    if (!odgovor) uspjeh?.();
  }

  return [poruka, naSlanje, ceka] as const;
}
