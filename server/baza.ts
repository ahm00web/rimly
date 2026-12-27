// Baza je jedan fajl, rimly.db. Ako ga nema, ovdje se napravi zajedno s tabelama i primjerima oglasa.

import Database from 'better-sqlite3';
import { kontakti, type Oglas } from '../src/lib/oglasi';
import { primjeri } from './primjeri';

export const db = new Database('rimly.db');
db.pragma('foreign_keys = ON'); // bez ovoga SQLite ne postuje REFERENCES

// ON DELETE CASCADE: kad se obrise korisnik, obrisu se i njegove sesije, auta, gume i oglasi
db.exec(`
  CREATE TABLE IF NOT EXISTS korisnici (
    id INTEGER PRIMARY KEY,
    ime TEXT NOT NULL,
    prezime TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    korisnicko_ime TEXT NOT NULL UNIQUE COLLATE NOCASE,
    telefon TEXT NOT NULL,
    datum_rodjenja TEXT NOT NULL,
    grad TEXT NOT NULL,
    sifra TEXT NOT NULL,                      -- otisak (hash), nikad prava sifra
    kontakt TEXT NOT NULL DEFAULT 'Poruka i poziv',
    napomena TEXT NOT NULL DEFAULT '',
    avatar TEXT NOT NULL DEFAULT 'narandzast',
    tekst TEXT NOT NULL DEFAULT 'obican',
    animacije TEXT NOT NULL DEFAULT 'da',
    napravljen TEXT NOT NULL DEFAULT CURRENT_DATE
  );

  CREATE TABLE IF NOT EXISTS sesije (
    kod TEXT PRIMARY KEY,                     -- isti kod je u kolacicu u browseru
    korisnik_id INTEGER NOT NULL REFERENCES korisnici(id) ON DELETE CASCADE,
    zapamti INTEGER NOT NULL,                 -- 1 ako je oznacio "Zapamti me"
    istice INTEGER NOT NULL                   -- vrijeme u milisekundama
  );

  CREATE TABLE IF NOT EXISTS oglasi (
    id INTEGER PRIMARY KEY,
    korisnik_id INTEGER REFERENCES korisnici(id) ON DELETE CASCADE,
    kategorija TEXT NOT NULL CHECK (kategorija IN ('felge', 'gume', 'ratkape')),
    naslov TEXT NOT NULL,
    stanje TEXT NOT NULL CHECK (stanje IN ('Novo', 'Polovno')),
    cijena INTEGER NOT NULL CHECK (cijena >= 0), -- 0 znaci da se poklanja
    grad TEXT NOT NULL,
    telefon TEXT NOT NULL,
    prodavac TEXT NOT NULL,
    opis TEXT NOT NULL DEFAULT '',
    objavljeno TEXT NOT NULL DEFAULT CURRENT_DATE,
    naslovna TEXT NOT NULL,                   -- slika na kartici
    oznake TEXT NOT NULL,                     -- JSON niz, npr. ["205/55 R16", "zimske"]
    osobine TEXT NOT NULL,                    -- JSON objekat, jer felge i gume nemaju ista polja
    vozila TEXT                               -- JSON niz
  );

  CREATE TABLE IF NOT EXISTS slike (
    id INTEGER PRIMARY KEY,
    oglas_id INTEGER NOT NULL REFERENCES oglasi(id) ON DELETE CASCADE,
    putanja TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS auta (
    id INTEGER PRIMARY KEY,
    korisnik_id INTEGER NOT NULL REFERENCES korisnici(id) ON DELETE CASCADE,
    naziv TEXT NOT NULL,
    godina TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS gume (
    id INTEGER PRIMARY KEY,
    auto_id INTEGER NOT NULL REFERENCES auta(id) ON DELETE CASCADE,
    dimenzija TEXT NOT NULL,
    sezona TEXT NOT NULL,
    dot TEXT NOT NULL,
    sara TEXT NOT NULL
  );
`);

type NoviOglas = Omit<Oglas, 'id' | 'objavljeno'> & { objavljeno?: string }; // bez datuma znaci danas

// Upise oglas i njegove slike. Koriste je primjeri ispod i forma za objavu (server/oglasi.ts).
export function dodajOglas(o: NoviOglas) {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO oglasi (korisnik_id, kategorija, naslov, stanje, cijena, grad, telefon, prodavac, opis, objavljeno, naslovna, oznake, osobine, vozila)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      o.korisnik_id ?? null, o.kategorija, o.naslov, o.stanje, o.cijena, o.grad, o.telefon, o.prodavac, o.opis,
      o.objavljeno ?? new Date().toISOString().slice(0, 10), o.naslovna,
      JSON.stringify(o.oznake), JSON.stringify(o.osobine), o.vozila ? JSON.stringify(o.vozila) : null,
    );
  for (const slika of o.slike) db.prepare('INSERT INTO slike (oglas_id, putanja) VALUES (?, ?)').run(lastInsertRowid, slika);
  return Number(lastInsertRowid);
}

const { broj } = db.prepare('SELECT COUNT(*) AS broj FROM oglasi').get() as { broj: number };
if (broj === 0) {
  primjeri.forEach((primjer, i) => {
    const prodavac = kontakti[i % 2]; // jedan oglas Vedad, sljedeci Ahmed
    dodajOglas({ ...primjer, prodavac: prodavac.ime, telefon: prodavac.broj, opis: '' });
  });
}
