// Express server. Pokreces ga sa "npm run dev" (dok radis) ili "npm run build" pa "npm start".

import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import { garaza } from './garaza';
import { korisnici } from './korisnici';
import { oglasi } from './oglasi';

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(express.json()); // iz zahtjeva napravi req.body
app.use(cookieParser()); // iz kolacica napravi req.cookies
app.use((_req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
  next();
});

app.use('/api', korisnici); // /api/registracija, /api/prijava, /api/odjava, /api/profil
app.use('/api/oglasi', oglasi);
app.use('/api/auta', garaza);
app.use('/api', (_req, res) => res.status(404).json({ greska: 'Ta adresa ne postoji.' }));

app.use('/uploads', express.static('uploads'));
app.use(express.static('dist')); // gotova stranica poslije "npm run build"
app.get('/{*adresa}', (_req, res) => res.sendFile(path.resolve('dist/index.html'))); // ostale adrese rjesava React Router

// Ako neka ruta pukne, korisnik dobije poruku, a mi gresku vidimo u terminalu
app.use((greska: Error & { code?: string }, _req: Request, res: Response, _next: NextFunction) => {
  if (greska.code?.startsWith('LIMIT_')) return res.status(400).json({ greska: 'Možeš dodati najviše 8 slika, svaka do 8 MB.' });
  console.error(greska);
  res.status(500).json({ greska: 'Nešto nije u redu. Probaj ponovo.' });
});

app.listen(port, () => console.log(`Rimly server radi na http://localhost:${port}`));
