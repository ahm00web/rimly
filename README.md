# Rimly

Rimly helps drivers check whether their tyres are still safe. Unsafe tyres are recycled or given away for a second use, never for driving, and only safe new or used tyres can be sold, along with wheels and hubcaps.

Project for CS412 Web Application Development. Group 28: Vedad Dzubur and Ahmed Musaefendic.

## The problem

Many drivers do not know how old their tyres are or how much tread is left, and used tyres are often sold without that information. Old tyres also end up as waste, although they can still be useful off the road.

How one tyre moves through the app:

1. **Check:** the driver enters the DOT code, season and tread depth and gets a rating.
2. **Garage:** Rimly remembers the tyres, shows until which year they are good and creates a calendar reminder.
3. **Second use:** a tyre that is not for the road is given away for a planter, a swing, garage protection, training or recycling (`/stare-gume`).
4. **Buying:** only tyres that are allowed on the road are for sale, plus wheels and hubcaps.

## Running it

You need [Node.js](https://nodejs.org) 22.22 or newer.

```
npm install
npm run dev
```

Open http://localhost:5173. The database `rimly.db` is created on the first start, together with sample ads. To start from scratch, stop the server and delete `rimly.db` and the `uploads` folder.

Production version, without the Vite server: `npm run build`, then `npm start`, then http://localhost:3001.

The app is in Bosnian. The ENG button in the header switches it to English.

## Technologies

React, React Router, TypeScript, Node.js, Express, SQLite (`better-sqlite3`), Vite and plain CSS.

## How it works

```
React (src/)  --fetch /api/...-->  Express (server/)  --SQL-->  SQLite (rimly.db)
```

1. The page asks `GET /api/profil` who is logged in. A new visitor sees registration first, and the login form on every later visit.
2. After login, the ads and the garage are loaded (`src/Podaci.tsx`), and every component reads them with `usePodaci()`.
3. When the user submits something, the server checks the data first, then writes it to the database, and the page refreshes.

## Folders

Names in the code are in Bosnian.

| Where | What it does |
| --- | --- |
| `server/index.ts` | the Express app and the order of middleware |
| `server/baza.ts` | tables and sample ads |
| `server/korisnici.ts` | registration, login, profile and the `morasBitiPrijavljen` (must be logged in) middleware |
| `server/oglasi.ts` | listing, posting and deleting ads |
| `server/garaza.ts` | the user's cars and tyres |
| `server/pravila.ts` | checks of what the user sends |
| `server/slike.ts` | photo uploads |
| `src/App.tsx` | all routes of the app |
| `src/Podaci.tsx` | profile, ads and garage for the whole app |
| `src/stranice/`, `src/components/` | pages and parts of pages |
| `src/components/CrtezGume.tsx` | the tyre drawn from the entered DOT and tread |
| `src/lib/vozila.ts` | car makes and models |
| `src/lib/namjene.ts` | what an old tyre can be used for |
| `src/lib/sigurnost.ts` | tyre rating rules, used by both the page and the server |
| `src/lib/prevod.ts` | English translation |

## API

| Method | Address | What it does |
| --- | --- | --- |
| POST | `/api/registracija` | creates a user and logs them in |
| POST | `/api/prijava` | email or username, password and "remember me" |
| POST | `/api/odjava` | deletes the session |
| GET, PUT, DELETE | `/api/profil` | data of the logged-in user |
| GET, POST | `/api/oglasi` | all ads, and a new ad with photos |
| DELETE | `/api/oglasi/:id` | deletes the user's own ad |
| GET, POST | `/api/auta` | the garage, and a new car |
| DELETE | `/api/auta/:id` | deletes a car |
| POST | `/api/auta/:id/gume` | adds tyres to a car |
| DELETE | `/api/auta/:id/gume/:guma` | deletes tyres |

## Database

`korisnici` (users) 1:N `sesije` (sessions), `auta` (cars) and `oglasi` (ads); `auta` 1:N `gume` (tyres); `oglasi` 1:N `slike` (photos). When a user is deleted, their rows in the other tables are deleted too (`ON DELETE CASCADE`).

## Tyre rating

| Rating | When |
| --- | --- |
| Not for the road | older than 5 years, winter or all-season below 6 mm of tread, summer below 4 mm |
| Caution | no DOT or tread depth, or a summer tyre in winter |
| Roadworthy | everything else |

A new winter or all-season tyre is taken to have 8 mm of tread and a summer tyre 7 mm. These limits are our own choice, on the safe side and stricter than the legal minimum. They are all in one place, `src/lib/sigurnost.ts`.

A tyre that is not for the road can only be given away and never appears among the tyres for sale. The server checks this too, so changing the page cannot get around the rule. The rating depends on what the seller enters, so each ad tells the buyer to check the DOT and tread in person.

## Data security

- Only a hash of the password is stored (`scrypt` with a random salt).
- A session is a random code in an `httpOnly` cookie. Without "remember me" it lasts while the tab is open, one day at most, and with it one year.
- All database queries use `?` or `@name` placeholders, so SQL injection does not work.
- The database, user photos and `.env` are not in the repository (`.gitignore`).
