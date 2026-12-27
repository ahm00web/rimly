// Kako izgleda jedan oglas i sta se od njega racuna. Sami oglasi su u bazi, vidi server/oglasi.ts

import { ocijeniGumu } from './sigurnost';

export type Kategorija = 'felge' | 'gume' | 'ratkape';

export type Oglas = {
  id: number;
  korisnik_id?: number | null; // ko ga je objavio, primjeri nemaju korisnika
  kategorija: Kategorija;
  naslov: string;
  oznake: string[]; // red ispod naslova, prva je dimenzija
  stanje: 'Novo' | 'Polovno';
  cijena: number; // u KM, za sve komade zajedno
  grad: string;
  objavljeno: string; // godina-mjesec-dan
  naslovna: string; // slika bez pozadine, ide na karticu
  slike: string[]; // fotografije prodavaca, idu na stranicu oglasa
  osobine: Record<string, string>; // po ovome rade filteri, vise vrijednosti odvoji zarezom: '5x100, 5x112'
  vozila?: string[];
  opis: string;
  prodavac: string;
  telefon: string;
  kontakt?: string; // kako prodavac zeli da mu se jave
};

// Stoje u footeru, na Pomoci i u oglasima. "broj" se vidi, a "telefon" ide u link za poziv i WhatsApp.
export const kontakti = [
  { ime: 'Vedad', broj: '062 266 581', telefon: '38762266581', email: '240302388@student.ius.edu.ba' },
  { ime: 'Ahmed', broj: '060 335 3444', telefon: '387603353444', email: '230302265@student.ius.edu.ba' },
];

export const kategorije: { id: Kategorija; naziv: string; opis: string }[] = [
  { id: 'felge', naziv: 'Felge', opis: 'Alu i čelične, po promjeru i rasponu šarafa' },
  { id: 'gume', naziv: 'Gume', opis: 'Ljetne, zimske i cjelogodišnje' },
  { id: 'ratkape', naziv: 'Ratkape', opis: 'Za čelične felge, 13 do 16 inča' },
];

// Guma koja vise nije za cestu. Nema je medju oglasima za prodaju, nego na /stare-gume.
export function nijeZaCestu(oglas: Oglas) {
  return oglas.kategorija === 'gume' && ocijeniGumu(oglas.osobine) === 'Nije za cestu';
}

// Poklon je sve sto ima cijenu 0. Guma za reciklazu je uvijek poklon, jer se ne smije prodati.
export function jePoklon(oglas: Oglas) {
  return oglas.cijena === 0 || nijeZaCestu(oglas);
}

// Red ispod naslova, npr. 205/55 R16 · zimske · DOT 2023
// \u00a0 je razmak na kojem se red ne lomi, pa kratke oznake ostaju u jednom redu
export function kratkiOpis(oglas: Oglas, t: (tekst: string) => string) {
  const oznake = oglas.oznake.map((o) => t(o)).map((o) => (o.length <= 12 ? o.replaceAll(' ', '\u00a0') : o));
  return oznake.join('\u00a0· ');
}

// Neko upise "16", neko "R16" ili 16". Kod guma pisemo R16, a kod felgi i ratkapa 16", da filteri rade.
export function srediPromjer(kategorija: Kategorija, promjer = '') {
  const broj = promjer.match(/\d+/)?.[0];
  if (!broj) return '';
  return kategorija === 'gume' ? `R${broj}` : `${broj}"`;
}

// Red ispod naslova za novi oglas. Isti je u pregledu na formi i kad ga server upise u bazu.
export function napraviOznake(o: Record<string, string>) {
  const dimenzija = [[o.sirina, o.visina].filter(Boolean).join('/'), o.promjer, o.raspon].filter(Boolean).join(' '); // 205/55 R16 ili 17" 5x112
  return [dimenzija, o.sezona?.toLowerCase(), o.dot && `DOT ${o.dot}`, o.razlog].filter(Boolean);
}

// 062 266 581 -> 38762266581, takav broj trazi WhatsApp
export function zaPoziv(telefon: string) {
  const broj = telefon.replace(/\D/g, '').replace(/^00/, '');
  return broj.startsWith('0') ? `387${broj.slice(1)}` : broj;
}
