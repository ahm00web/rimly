import { modeli, type Model } from './auta';
import type { Auto } from './korisnik';
import { kategorije, type Kategorija, type Oglas } from './oglasi';
import { engleski } from './prevod';
import { ocijeniGumu } from './sigurnost';

export type Stranica = Kategorija | 'oglasi'; // "oglasi" je stranica sa svim kategorijama

// Nazivi se koriste u filterima, u formi za objavu i na oglasu
export const nazivi: Record<string, string> = {
  q: 'Pretraga',
  auto: 'Auto',
  sirina: 'Širina',
  visina: 'Visina',
  promjer: 'Promjer',
  raspon: 'Raspon šarafa',
  vrsta: 'Vrsta felge',
  ocjena: 'Ocjena',
  sezona: 'Sezona',
  stanje: 'Stanje',
  cijena: 'Cijena do (KM)',
  sara: 'Dubina šare (mm)',
  dot: 'Godina proizvodnje',
  razlog: 'Zašto nije za cestu',
  namjena: 'Može poslužiti za',
  marka: 'Proizvođač',
  kom: 'Broj komada',
  indeks: 'Indeks nosivosti i brzine',
  felge: 'Sa felgama',
  dostava: 'Dostava',
  grad: 'Grad',
};

// Koji filteri se vide na kojoj stranici
export const filteri: Record<Stranica, string[]> = {
  felge: ['promjer', 'raspon', 'vrsta', 'stanje', 'cijena', 'marka', 'kom', 'grad'],
  gume: ['ocjena', 'sirina', 'visina', 'promjer', 'sezona', 'stanje', 'cijena', 'sara', 'dot', 'marka', 'kom', 'grad'],
  ratkape: ['promjer', 'stanje', 'cijena', 'marka', 'kom', 'grad'],
  oglasi: ['stanje', 'cijena', 'kom', 'grad'],
};

export const kvacice = ['ocjena', 'sezona', 'stanje', 'vrsta']; // ovdje se bira vise opcija, ostalo je padajuci meni
export const najmanje = ['sara', 'dot']; // ovdje se trazi ta vrijednost ili veca

// Jedna osobina oglasa kao niz, npr. '5x100, 5x112' -> ['5x100', '5x112']
function vrijednosti(oglas: Oglas, kljuc: string) {
  const sve: Record<string, string> = { ...oglas.osobine, stanje: oglas.stanje, grad: oglas.grad, ocjena: ocijeniGumu(oglas.osobine) };
  return sve[kljuc] ? sve[kljuc].split(', ') : [];
}

// U filteru se nudi samo ono sto postoji u oglasima. Sortira se po "hr" jer Chrome ne zna "bs".
export function opcije(oglasi: Oglas[], stranica: Stranica, kljuc: string) {
  const lista = oglasi.filter((o) => stranica === 'oglasi' || o.kategorija === stranica);

  // Za cijenu se nude okrugli iznosi izmedju najjeftinijeg i najskupljeg oglasa
  if (kljuc === 'cijena') {
    const cijene = lista.map((o) => o.cijena);
    return ['50', '100', '200', '300', '500', '800'].filter((c) => Number(c) >= Math.min(...cijene) && Number(c) < Math.max(...cijene));
  }

  const sve = lista.flatMap((o) => vrijednosti(o, kljuc));
  const bezDuplih = [...new Set(sve)];
  return bezDuplih.sort((a, b) => a.localeCompare(b, 'hr', { numeric: true }));
}

// "Škoda" -> "skoda", a "205/55 R16" i "205/55r16" -> "205 55 16"
function pojednostavi(tekst: string) {
  return tekst
    .toLowerCase()
    .replaceAll('đ', 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // kvacice sa č, ć, š i ž
    .replace(/[/r](?=\d)/g, ' '); // "/" i "r" ispred broja postaju razmak
}

// "golf 7", "vw golf 7" i "Volkswagen Golf 7" su isto auto
export function nadjiModel(naziv: string) {
  const trazeno = ` ${pojednostavi(naziv).replace('volkswagen', 'vw').trim()}`;
  return /[a-z]/.test(trazeno) ? modeli.find((m) => ` ${pojednostavi(m.naziv)}`.endsWith(trazeno)) : undefined;
}

// Guma ide na auto ako je iste dimenzije, a felga ako ima isti promjer i raspon šarafa. Stare gume ne nudimo.
function odgovara({ kategorija, osobine }: Oglas, auto: Model) {
  if (kategorija === 'gume') return auto.dimenzije.includes(`${osobine.sirina}/${osobine.visina} ${osobine.promjer}`) && ocijeniGumu(osobine) !== 'Nije za cestu';
  const istiPromjer = auto.dimenzije.some((d) => d.endsWith(`R${parseInt(osobine.promjer)}`));
  return istiPromjer && (kategorija === 'ratkape' || osobine.raspon.split(', ').includes(auto.raspon));
}

// Adresa sa oglasima za auto iz garaze. Ako mu ne znamo fabricke dimenzije, trazimo po gumama koje ima.
export function oglasiZaAuto({ naziv, gume }: Pick<Auto, 'naziv' | 'gume'>) {
  if (modeli.some((m) => m.naziv === naziv)) return `/oglasi?auto=${encodeURIComponent(naziv)}`;
  return gume.length > 0 ? `/gume?q=${encodeURIComponent(gume[0].dimenzija)}` : undefined;
}

// Oglasi koji odgovaraju adresi, npr. ?sirina=205&sezona=Zimske&q=michelin
export function nadjiOglase(oglasi: Oglas[], stranica: Stranica, adresa: URLSearchParams) {
  const upisano = adresa.get('q') ?? '';
  const auto = nadjiModel(adresa.get('auto') ?? upisano); // ko u pretragu upise "golf 7" trazi oglase za to auto
  const rijeci = auto ? [] : pojednostavi(upisano).split(' ');

  return oglasi.filter((oglas) => {
    if (stranica !== 'oglasi' && oglas.kategorija !== stranica) return false;
    if (auto && !odgovara(oglas, auto)) return false;

    // Svaka upisana rijec mora biti pocetak neke rijeci u oglasu, na bosanskom ili na engleskom (felge su i wheels i rims)
    const naziv = kategorije.find((k) => k.id === oglas.kategorija)!.naziv;
    const tekst = [oglas.naslov, naziv, oglas.grad, oglas.stanje, ...oglas.oznake, ...(oglas.vozila ?? [])];
    const prevod = tekst.map((dio) => engleski[dio] ?? '');
    const rijeciOglasa = pojednostavi([...tekst, ...prevod, oglas.kategorija === 'felge' ? 'rims' : ''].join(' ')).split(' ');
    if (!rijeci.every((rijec) => rijeciOglasa.some((r) => r.startsWith(rijec)))) return false;

    // Oglas ostaje samo ako prolazi svaki filter
    return filteri[stranica].every((kljuc) => {
      const trazeno = adresa.getAll(kljuc).filter((v) => v !== ''); // brza pretraga salje i prazna polja
      const ima = vrijednosti(oglas, kljuc);
      if (trazeno.length === 0) return true; // ovaj filter nije izabran
      if (kljuc === 'cijena') return oglas.cijena <= Number(trazeno[0]);
      if (najmanje.includes(kljuc)) return Number(ima[0]) >= Number(trazeno[0]);
      return trazeno.some((t) => ima.includes(t));
    });
  });
}
