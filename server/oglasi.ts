// Oglasi: lista, objava i brisanje

import { rmSync } from 'node:fs';
import { Router } from 'express';
import { kategorije, napraviOznake } from '../src/lib/oglasi';
import { db, dodajOglas } from './baza';
import { morasBitiPrijavljen } from './korisnici';
import { nadjiGresku, uzmiOsobine } from './pravila';
import { obrisiSlike, primiSlike } from './slike';

export const oglasi = Router();
oglasi.use(morasBitiPrijavljen);

type Red = { id: number; oznake: string; osobine: string; vozila: string | null };

oglasi.get('/', (_req, res) => {
  const redovi = db
    .prepare('SELECT oglasi.*, korisnici.kontakt FROM oglasi LEFT JOIN korisnici ON korisnici.id = oglasi.korisnik_id ORDER BY objavljeno DESC, oglasi.id DESC')
    .all() as Red[];
  const slike = db.prepare('SELECT oglas_id, putanja FROM slike ORDER BY id').all() as { oglas_id: number; putanja: string }[];

  res.json(
    redovi.map((red) => ({
      ...red,
      oznake: JSON.parse(red.oznake),
      osobine: JSON.parse(red.osobine),
      vozila: red.vozila ? JSON.parse(red.vozila) : undefined,
      slike: slike.filter((s) => s.oglas_id === red.id).map((s) => s.putanja),
    })),
  );
});

oglasi.post('/', primiSlike, (req, res) => {
  const { korisnik } = res.locals;
  const fajlovi = (req.files ?? []) as Express.Multer.File[];
  const tekst = (polje: string, duzina: number) => String(req.body[polje] ?? '').trim().slice(0, duzina);

  const kategorija = kategorije.find((k) => k.id === req.body.kategorija)?.id;
  const naslov = tekst('naslov', 60);
  const grad = tekst('grad', 40);
  const telefon = tekst('telefon', 20);
  const cijena = Number(req.body.cijena || 0);
  const osobine = kategorija ? uzmiOsobine(kategorija, req.body) : {};

  const greska = !kategorija || !naslov || !grad || !telefon ? 'Popuni naslov, grad i telefon.' : nadjiGresku(kategorija, cijena, osobine);
  if (greska || !kategorija) {
    for (const fajl of fajlovi) rmSync(fajl.path, { force: true }); // oglas nije prosao, pa ni slike ne trebaju
    return res.status(400).json({ greska });
  }

  const slike = fajlovi.map((fajl) => `/uploads/${fajl.filename}`);
  const id = dodajOglas({
    korisnik_id: korisnik.id,
    prodavac: korisnik.ime,
    kategorija, naslov, grad, telefon, cijena, osobine, slike,
    stanje: req.body.stanje === 'Novo' ? 'Novo' : 'Polovno',
    opis: tekst('opis', 1000),
    oznake: napraviOznake(osobine),
    naslovna: slike[0] ?? (osobine.razlog ? '/slike/bez-pozadine/stare-gume-205-55-16.webp' : `/slike/kategorije/${kategorija}.jpg`),
  });
  res.status(201).json({ id });
});

// Brise samo svoj oglas, zato je u upitu i korisnik_id
oglasi.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const moj = db.prepare('SELECT id FROM oglasi WHERE id = ? AND korisnik_id = ?').get(id, res.locals.korisnik.id);
  if (!moj) return res.status(404).json({ greska: 'Tog oglasa više nema.' });
  obrisiSlike('oglas_id = ?', id);
  db.prepare('DELETE FROM oglasi WHERE id = ?').run(id);
  res.json({});
});
