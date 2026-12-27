import { createContext, useContext, useEffect, useState } from 'react';
import { posalji, uzmi } from './api';
import type { Auto, Profil } from './lib/korisnik';
import type { Oglas } from './lib/oglasi';

type Podaci = { profil: Profil | null; oglasi: Oglas[]; auta: Auto[] };
type Vrijednost = Podaci & { osvjezi: () => Promise<void>; odjavi: () => Promise<void> };

const prazno: Podaci = { profil: null, oglasi: [], auta: [] };
const Kontekst = createContext<Vrijednost>({ ...prazno, osvjezi: async () => {}, odjavi: async () => {} });

// Svaka komponenta moze uzeti podatke sa: const { profil, oglasi } = usePodaci()
export const usePodaci = () => useContext(Kontekst);

// Stoji oko cijele aplikacije. Jednom ucita profil, oglase i garazu sa servera, a poslije svake promjene ih osvjezi.
export function PodaciAplikacije({ children }: { children: React.ReactNode }) {
  const [podaci, setPodaci] = useState<Podaci>();
  const [greska, setGreska] = useState(false);

  async function osvjezi() {
    const profil = await uzmi<Profil | null>('/profil');
    if (!profil) return setPodaci(prazno);
    const [oglasi, auta] = await Promise.all([uzmi<Oglas[]>('/oglasi'), uzmi<Auto[]>('/auta')]);
    setPodaci({ profil, oglasi, auta });
  }

  async function odjavi() {
    await posalji('POST', '/odjava');
    setPodaci(prazno);
  }

  useEffect(() => {
    // Ko nije oznacio "Zapamti me", prijavljuje se svaki put kad ponovo otvori stranicu.
    // sessionStorage traje dok je kartica otvorena, pa obicno osvjezavanje ne odjavi korisnika.
    async function pokreni() {
      const profil = await uzmi<Profil | null>('/profil');
      if (profil && !profil.zapamti && !sessionStorage.getItem('prijavljen')) setPodaci(prazno);
      else await osvjezi();
    }
    pokreni().catch(() => setGreska(true));
  }, []);

  if (greska) return <main className="sirina stranica"><h1>Server ne odgovara</h1><p>Osvježi stranicu za koji trenutak.</p></main>;
  if (!podaci) return null; // jos se ucitava
  return <Kontekst value={{ ...podaci, osvjezi, odjavi }}>{children}</Kontekst>;
}
