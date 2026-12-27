// Registracija, prijava, odjava i podaci profila

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { db } from './baza';
import { obrisiSlike } from './slike';

export type Korisnik = { id: number; ime: string; telefon: string; sifra: string; [polje: string]: unknown };

const dan = 1000 * 60 * 60 * 24;

// Polja iz registracije, koliko najvise slova imaju i kako se zovu u poruci o gresci
const obavezna: Record<string, [number, string]> = {
  ime: [30, 'ime'],
  prezime: [40, 'prezime'],
  email: [60, 'email'],
  telefon: [20, 'telefon'],
  datum_rodjenja: [10, 'datum rođenja'],
  grad: [40, 'grad'],
  korisnicko_ime: [20, 'korisničko ime'],
};
const dodatna: Record<string, number> = { kontakt: 20, napomena: 160, avatar: 10, tekst: 10, animacije: 2 };

// ---------- Sifra ----------

// Otisak se iz iste sifre i iste "soli" uvijek dobije isti, a nazad se ne moze procitati.
// So je slucajna, pa dva korisnika s istom sifrom nemaju isti otisak.
function otisak(sifra: string, so = randomBytes(16).toString('hex')) {
  return `${so}:${scryptSync(sifra, so, 32).toString('hex')}`;
}

function tacnaSifra(sifra: string, sacuvano: string) {
  const [so] = sacuvano.split(':');
  return timingSafeEqual(Buffer.from(otisak(sifra, so)), Buffer.from(sacuvano));
}

// ---------- Pomocne funkcije ----------

function uzmi(tijelo: Record<string, unknown>, polje: string, duzina: number) {
  return String(tijelo?.[polje] ?? '').trim().slice(0, duzina);
}

// Provjeri podatke i vrati ili gresku ili sredjene podatke. Ista pravila su za registraciju i za promjenu profila.
function provjeri(tijelo: Record<string, unknown>, mojId = 0) {
  const p: Record<string, string> = {};
  for (const [polje, [duzina, naziv]] of Object.entries(obavezna)) {
    p[polje] = uzmi(tijelo, polje, duzina);
    if (!p[polje]) return { greska: `Upiši ${naziv}.` };
  }
  if (!/^\S+@\S+\.\S+$/.test(p.email)) return { greska: 'Provjeri email.' };
  if (p.korisnicko_ime.includes('@')) return { greska: 'Korisničko ime ne može imati znak @.' }; // da se u prijavi ne pomijesa s emailom
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.datum_rodjenja) || p.datum_rodjenja > new Date().toISOString().slice(0, 10)) return { greska: 'Provjeri datum rođenja.' };

  const zauzeto = db.prepare('SELECT id FROM korisnici WHERE (email = ? OR korisnicko_ime = ?) AND id != ?').get(p.email, p.korisnicko_ime, mojId);
  if (zauzeto) return { greska: 'Taj email ili korisničko ime već postoji.' };
  return { podaci: p };
}

// Napravi sesiju: slucajan kod ide u bazu i u kolacic. Po njemu znamo ko salje zahtjev.
function prijaviKorisnika(res: Response, korisnikId: number | bigint, zapamti: boolean) {
  const kod = randomBytes(32).toString('hex');
  const traje = zapamti ? dan * 365 : dan;
  db.prepare('DELETE FROM sesije WHERE istice < ?').run(Date.now()); // usput pobrisi istekle
  db.prepare('INSERT INTO sesije (kod, korisnik_id, zapamti, istice) VALUES (?, ?, ?, ?)').run(kod, korisnikId, zapamti ? 1 : 0, Date.now() + traje);

  // Bez maxAge kolacic nestane kad se browser zatvori. httpOnly: JavaScript na stranici ga ne moze procitati.
  res.cookie('sesija', kod, { httpOnly: true, sameSite: 'lax', secure: process.env.HTTPS === 'da', maxAge: zapamti ? traje : undefined });
}

function nadjiKorisnika(req: Request) {
  return db
    .prepare('SELECT korisnici.*, sesije.zapamti FROM sesije JOIN korisnici ON korisnici.id = sesije.korisnik_id WHERE sesije.kod = ? AND sesije.istice > ?')
    .get(req.cookies.sesija ?? '', Date.now()) as Korisnik | undefined;
}

// Middleware: stoji ispred ruta za koje korisnik mora biti prijavljen
export function morasBitiPrijavljen(req: Request, res: Response, next: NextFunction) {
  const korisnik = nadjiKorisnika(req);
  if (!korisnik) return res.status(401).json({ greska: 'Prijavi se da nastaviš.' });
  res.locals.korisnik = korisnik;
  next();
}

// ---------- Rute ----------

export const korisnici = Router();

korisnici.post('/registracija', (req, res) => {
  const { greska, podaci } = provjeri(req.body);
  if (!podaci) return res.status(400).json({ greska });
  const sifra = String(req.body.sifra ?? '');
  if (!sifra) return res.status(400).json({ greska: 'Upiši šifru.' });

  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO korisnici (ime, prezime, email, telefon, datum_rodjenja, grad, korisnicko_ime, sifra)
       VALUES (@ime, @prezime, @email, @telefon, @datum_rodjenja, @grad, @korisnicko_ime, @sifra)`,
    )
    .run({ ...podaci, sifra: otisak(sifra) });
  prijaviKorisnika(res, lastInsertRowid, false);
  res.status(201).json({});
});

korisnici.post('/prijava', (req, res) => {
  const ident = uzmi(req.body, 'ident', 60);
  const korisnik = db.prepare('SELECT * FROM korisnici WHERE email = ? OR korisnicko_ime = ?').get(ident, ident) as Korisnik | undefined;
  if (!korisnik || !tacnaSifra(String(req.body.sifra ?? ''), korisnik.sifra)) {
    return res.status(401).json({ greska: 'Podaci za prijavu nisu tačni.' }); // ne kazemo sta je pogresno
  }
  prijaviKorisnika(res, korisnik.id, Boolean(req.body.zapamti));
  res.json({});
});

korisnici.post('/odjava', (req, res) => {
  db.prepare('DELETE FROM sesije WHERE kod = ?').run(req.cookies.sesija ?? '');
  res.clearCookie('sesija').json({});
});

// Ko sam ja? Stranica ovo pita cim se otvori. null znaci da niko nije prijavljen.
korisnici.get('/profil', (req, res) => {
  const korisnik = nadjiKorisnika(req);
  if (!korisnik) return res.json(null);
  const { sifra, ...ostalo } = korisnik; // otisak sifre ne ide u browser
  res.json(ostalo);
});

korisnici.put('/profil', morasBitiPrijavljen, (req, res) => {
  const { korisnik } = res.locals;
  const { greska, podaci } = provjeri(req.body, korisnik.id);
  if (!podaci) return res.status(400).json({ greska });

  for (const [polje, duzina] of Object.entries(dodatna)) podaci[polje] = uzmi(req.body, polje, duzina);
  const novaSifra = String(req.body.novaSifra ?? '');
  podaci.sifra = novaSifra ? otisak(novaSifra) : korisnik.sifra;

  const polja = Object.keys(podaci).map((polje) => `${polje} = @${polje}`).join(', '); // nazivi su iz nasih spiskova gore, ne od korisnika
  db.prepare(`UPDATE korisnici SET ${polja} WHERE id = @id`).run({ ...podaci, id: korisnik.id });
  res.json({});
});

korisnici.delete('/profil', morasBitiPrijavljen, (_req, res) => {
  const { id } = res.locals.korisnik;
  obrisiSlike('oglas_id IN (SELECT id FROM oglasi WHERE korisnik_id = ?)', id);
  db.prepare('DELETE FROM korisnici WHERE id = ?').run(id);
  res.clearCookie('sesija').json({});
});
