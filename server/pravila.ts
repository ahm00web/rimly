// Provjere onoga sto korisnik posalje. Ovdje nema baze, samo pravila.

import { filteri } from '../src/lib/filteri';
import { srediPromjer, type Kategorija } from '../src/lib/oglasi';
import { najmanjeSare, ocijeniGumu } from '../src/lib/sigurnost';

export type Guma = { dimenzija: string; sezona: string; dot: string; sara: string };

// Vrati gresku ili sredjene podatke o gumi
export function provjeriGumu(tijelo: Record<string, unknown>): { greska?: string; guma?: Guma } {
  const dio = String(tijelo.dimenzija ?? '').trim().match(/^(\d{3})\D*(\d{2})\D*(\d{2})(\s.*)?$/); // prolazi i 205/55r16 i 205 55 16 i 205/55 R16 91H
  const sezona = String(tijelo.sezona);
  const dot = Number(tijelo.dot);
  const sara = Number(tijelo.sara);
  if (!dio) return { greska: 'Dimenziju upiši kao 205/55 R16.' };
  if (!(sezona in najmanjeSare) || !(dot >= 1980 && dot <= new Date().getFullYear()) || !(sara >= 0 && sara <= 20)) return { greska: 'Provjeri godinu i dubinu šare.' };
  return { guma: { dimenzija: `${dio[1]}/${dio[2]} R${dio[3]}`, sezona, dot: String(dot), sara: String(sara) } };
}

// Od polja iz forme uzmi samo ona koja ta kategorija ima
export function uzmiOsobine(kategorija: Kategorija, tijelo: Record<string, string>) {
  const osobine: Record<string, string> = {};
  for (const polje of [...filteri[kategorija], 'razlog', 'namjena']) {
    const vrijednost = String(tijelo[polje] ?? '').trim().slice(0, 80);
    if (vrijednost && !['stanje', 'cijena', 'grad', 'ocjena'].includes(polje)) osobine[polje] = vrijednost;
  }
  if (osobine.promjer) osobine.promjer = srediPromjer(kategorija, osobine.promjer);
  osobine.kom ||= '1';
  if (kategorija === 'gume' && ocijeniGumu(osobine) === 'Nije za cestu') osobine.namjena ||= 'Reciklaža'; // stara guma uvijek ima bar jednu namjenu
  else delete osobine.namjena;
  return osobine;
}

// Vrati gresku ako oglas nije dobar. Guma koja nije za cestu ne moze se prodati, samo pokloniti.
export function nadjiGresku(kategorija: Kategorija, cijena: number, osobine: Record<string, string>) {
  if (!Number.isInteger(cijena) || cijena < 0 || cijena > 100000) return 'Provjeri cijenu.';
  if (kategorija !== 'gume' || osobine.razlog) return cijena > 0 && osobine.razlog ? 'Stare gume se mogu samo pokloniti.' : '';

  const { dot, sara, sezona } = osobine;
  if (!(sezona in najmanjeSare)) return 'Izaberi sezonu.';
  if (!(Number(dot) >= 1980 && Number(dot) <= new Date().getFullYear()) || !(Number(sara) >= 0 && Number(sara) <= 20)) return 'Provjeri godinu i dubinu šare.';
  if (cijena > 0 && ocijeniGumu(osobine) === 'Nije za cestu') return 'Ova guma nije sigurna za vožnju, pa se ne može prodati. Možeš je samo pokloniti.';
  return '';
}
