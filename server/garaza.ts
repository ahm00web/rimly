// Garaza: auta korisnika i gume za svako auto

import { Router } from 'express';
import { nadjiModel } from '../src/lib/filteri';
import { db } from './baza';
import { morasBitiPrijavljen } from './korisnici';
import { provjeriGumu, type Guma } from './pravila';

const najviseAuta = 6;
const najviseGuma = 4; // setova po autu

export const garaza = Router();
garaza.use(morasBitiPrijavljen);

type Auto = { id: number; naziv: string; godina: string };

function mojaAuta(korisnikId: number) {
  return db.prepare('SELECT id, naziv, godina FROM auta WHERE korisnik_id = ? ORDER BY id').all(korisnikId) as Auto[];
}

function gumeZa(autoId: number) {
  return db.prepare('SELECT id, dimenzija, sezona, dot, sara FROM gume WHERE auto_id = ? ORDER BY id').all(autoId);
}

garaza.get('/', (_req, res) => {
  res.json(mojaAuta(res.locals.korisnik.id).map((auto) => ({ ...auto, gume: gumeZa(auto.id) })));
});

function dodajGumu(autoId: number, g: Guma) {
  db.prepare('INSERT INTO gume (auto_id, dimenzija, sezona, dot, sara) VALUES (?, ?, ?, ?, ?)').run(autoId, g.dimenzija, g.sezona, g.dot, g.sara);
}

// "vw golf 7" i "Golf 7" su isto auto, pa ga upisemo onako kako stoji na nasoj listi
function srediNaziv(naziv: unknown) {
  const upisano = String(naziv ?? '').trim().slice(0, 60);
  return nadjiModel(upisano)?.naziv ?? upisano;
}

garaza.post('/', (req, res) => {
  const { id } = res.locals.korisnik;
  const naziv = srediNaziv(req.body.naziv);
  if (!naziv) return res.status(400).json({ greska: 'Upiši marku i model.' });
  if (mojaAuta(id).length >= najviseAuta) return res.status(400).json({ greska: 'Garaža je puna. Obriši neko auto pa probaj ponovo.' });

  db.prepare('INSERT INTO auta (korisnik_id, naziv, godina) VALUES (?, ?, ?)').run(id, naziv, String(req.body.godina ?? '').slice(0, 4));
  res.status(201).json({});
});

garaza.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM auta WHERE id = ? AND korisnik_id = ?').run(req.params.id, res.locals.korisnik.id);
  res.json({});
});

garaza.post('/:id/gume', (req, res) => {
  const auto = mojaAuta(res.locals.korisnik.id).find((a) => a.id === Number(req.params.id));
  if (!auto) return res.status(404).json({ greska: 'Tog auta više nema u garaži.' });
  if (gumeZa(auto.id).length >= najviseGuma) return res.status(400).json({ greska: 'Za jedno auto možeš upisati najviše 4 seta guma.' });

  const { greska, guma } = provjeriGumu(req.body);
  if (!guma) return res.status(400).json({ greska });
  dodajGumu(auto.id, guma);
  res.status(201).json({});
});

garaza.delete('/:id/gume/:guma', (req, res) => {
  db.prepare('DELETE FROM gume WHERE id = ? AND auto_id IN (SELECT id FROM auta WHERE id = ? AND korisnik_id = ?)').run(req.params.guma, req.params.id, res.locals.korisnik.id);
  res.json({});
});
