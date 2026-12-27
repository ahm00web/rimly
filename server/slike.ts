// Slike koje korisnici posalju uz oglas. Fajl ide u folder uploads, a u bazu samo putanja do njega.

import { randomUUID } from 'node:crypto';
import { mkdirSync, rmSync } from 'node:fs';
import multer from 'multer';
import { db } from './baza';

mkdirSync('uploads', { recursive: true });

const nastavci: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Middleware koji primi najvise 8 slika do 8 MB. Ime fajla biramo mi, da ga korisnik ne moze podvaliti.
export const primiSlike = multer({
  storage: multer.diskStorage({
    destination: 'uploads',
    filename: (_req, fajl, gotovo) => gotovo(null, randomUUID() + nastavci[fajl.mimetype]),
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 8 },
  fileFilter: (_req, fajl, gotovo) => gotovo(null, fajl.mimetype in nastavci),
}).array('slike');

// Obrise fajlove slika. "uslov" pisemo samo mi u kodu, a vrijednost ide odvojeno.
export function obrisiSlike(uslov: string, vrijednost: number) {
  const slike = db.prepare(`SELECT putanja FROM slike WHERE ${uslov}`).all(vrijednost) as { putanja: string }[];
  for (const { putanja } of slike) if (putanja.startsWith('/uploads/')) rmSync(putanja.slice(1), { force: true });
}
