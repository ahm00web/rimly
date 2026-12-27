import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { posalji } from '@/api';
import Ikona from '@/components/Ikone';
import IzborSlika, { type Slika } from '@/components/IzborSlika';
import { useT } from '@/components/Jezik';
import KarticaOglasa from '@/components/KarticaOglasa';
import { filteri, kvacice, nazivi, opcije } from '@/lib/filteri';
import { jePoklon, kategorije, napraviOznake, srediPromjer, type Kategorija, type Oglas } from '@/lib/oglasi';
import { najviseGodina } from '@/lib/sigurnost';
import { usePodaci } from '@/Podaci';

const koraci = ['Kategorija', 'Detalji', 'Slike', 'Cijena i kontakt'];
const obavezna = ['sirina', 'visina', 'promjer', 'raspon', 'kom']; // bez dimenzije kupac oglas ne moze naci

const dodatno = ['Moguć dogovor oko cijene ili zamjena', 'Moguća dostava brzom poštom', 'Moguća montaža'];

export default function Objavi() {
  const t = useT();
  const { profil, oglasi, osvjezi } = usePodaci();
  const { ime, grad, telefon, kontakt, napomena } = profil!; // na ovu stranicu dolazi samo prijavljen korisnik
  const [gotovo, setGotovo] = useState(false);
  const [greska, setGreska] = useState('');
  const [ceka, setCeka] = useState(false);
  const [slike, setSlike] = useState<Slika[]>([]);
  const [podaci, setPodaci] = useState<Record<string, string>>({ grad }); // sve sto je upisano u formu

  // Korak stoji u adresi, npr. /objavi?korak=2, pa dugme nazad u browseru vrati korak i ne izgubi upisano
  const [adresa, setAdresa] = useSearchParams();
  const korak = podaci.kategorija ? Number(adresa.get('korak') ?? 1) : 1;

  const vrsta = (podaci.kategorija ?? 'gume') as Kategorija;
  // Ocjena se racuna sama, ovih pet iza nje ima svoje mjesto u formi, a ostala polja se slazu sama
  const ostalaPolja = filteri[vrsta].filter((kljuc) => !['ocjena', 'stanje', 'cijena', 'grad', 'dot', 'sara'].includes(kljuc));

  // Od upisanog slozimo oglas, isti kao u lib/oglasi.ts
  const oglas: Oglas = {
    id: 0, // kartica u pregledu se ne moze kliknuti
    kategorija: vrsta,
    naslov: podaci.naslov || t('Naslov oglasa'),
    oznake: napraviOznake({ ...podaci, promjer: srediPromjer(vrsta, podaci.promjer) }),
    stanje: podaci.stanje === 'Novo' ? 'Novo' : 'Polovno',
    cijena: podaci.namjera === 'Poklanjam' ? 0 : Number(podaci.cijena) || 100, // 100 je primjer dok se ne upise prava
    grad: podaci.grad || t('Grad'),
    objavljeno: '',
    naslovna: slike[0]?.adresa ?? `/slike/kategorije/${vrsta}.jpg`,
    slike: [],
    osobine: { ...podaci, kom: podaci.kom || '4' },
    opis: '',
    prodavac: ime,
    telefon,
  };
  const poklon = jePoklon(oglas); // forma tada ne pita za cijenu i montazu

  function zapamti(e: React.FormEvent<HTMLFormElement>) {
    // Sva polja iz forme kao objekat, npr. { naslov: 'Moje felge', grad: 'Zenica' }
    const upisano = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setPodaci({ ...podaci, ...upisano });
  }

  function idiNaKorak(broj: number) {
    setAdresa({ korak: String(broj) });
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('.koraci')?.focus(); // Tab poslije ovoga ide na prvo polje
  }

  async function dalje(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    zapamti(e);
    if (korak < koraci.length) return idiNaKorak(korak + 1);

    // Zadnji korak: sve upisano i slike idu na server
    const zadnjiKorak = new FormData(e.currentTarget);
    const sve = { ...podaci, ...Object.fromEntries(zadnjiKorak) } as Record<string, string>;
    const forma = new FormData();
    for (const [polje, vrijednost] of Object.entries(sve)) forma.set(polje, vrijednost);
    forma.set('cijena', poklon ? '0' : sve.cijena);
    forma.set('opis', [sve.opis, ...dodatno.filter((tekst) => zadnjiKorak.has(tekst))].filter(Boolean).join('\n'));
    for (const slika of slike) forma.append('slike', slika.fajl);

    setCeka(true);
    const odgovor = await posalji('POST', '/oglasi', forma);
    if (!odgovor) await osvjezi();
    setCeka(false);
    setGreska(odgovor);
    setGotovo(!odgovor);
  }

  if (gotovo) {
    const moj = oglasi.find((o) => o.korisnik_id === profil!.id); // najnoviji je prvi
    return (
      <main className="sirina stranica objavi">
        <div className="kutija nije-nadjeno" role="status">
          <h2>{t('Hvala, {}.', ime)}</h2>
          <p>{t('Oglas je objavljen. Svoje oglase možeš obrisati na profilu.')}</p>
          <Link to={`/oglas/${moj?.id}`} className="dugme">{t('Pogledaj svoj oglas')}</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="sirina stranica objavi">
      <title>{`${t('Objavi oglas')} | Rimly`}</title>
      <h1>{t('Objavi oglas')}</h1>

      {/* Tocak se na "Dalje" otkotrlja do sljedeceg koraka, svaki korak je 25% sirine */}
      <img src="/slike/tocak.webp" alt="" width={96} height={96} className="tocak-koraka" style={{ marginLeft: `calc(${korak * 25}% - 3rem)`, rotate: `${korak * 360}deg` }} />
      <ol className="koraci" tabIndex={-1}>
        {koraci.map((naziv, i) => (
          <li key={naziv} className={i < korak ? 'gotovo' : ''} aria-current={i + 1 === korak ? 'step' : undefined}>
            <span className="sitno">{t('Korak {}', i + 1)}</span>
            <span>{t(naziv)}</span>
          </li>
        ))}
      </ol>

      <div className="objavi-raspored">
        {/* Svaki korak je fieldset. Kad je disabled, CSS ga sakrije, a upisano ostane. */}
        <form className="forma" onChange={zapamti} onSubmit={dalje}>
          <fieldset className="korak" disabled={korak !== 1}>
            <h2>{t('Šta objavljuješ?')}</h2>
            <div className="vrste">
              {kategorije.map((k) => (
                <label key={k.id}>
                  <img src={`/slike/kategorije/${k.id}.jpg`} alt="" width={800} height={600} />
                  <span className="kvacica"><input type="radio" name="kategorija" value={k.id} defaultChecked={k.id === 'gume'} /> {t(k.naziv)}</span>
                </label>
              ))}
            </div>
            <div className="red">
              <label className="pilula"><input type="radio" name="stanje" value="Polovno" defaultChecked />{t('Polovno')}</label>
              <label className="pilula"><input type="radio" name="stanje" value="Novo" />{t('Novo')}</label>
            </div>
            <div className="red">
              <label className="pilula"><input type="radio" name="namjera" value="Prodajem" defaultChecked />{t('Prodajem')}</label>
              <label className="pilula"><input type="radio" name="namjera" value="Poklanjam" />{t('Poklanjam')}</label>
            </div>
          </fieldset>

          <fieldset className="korak" disabled={korak !== 2}>
            <h2>{t('Detalji')}</h2>
            {vrsta === 'gume' && (
              <div className="uputa">
                <img src="/slike/oznaka-na-gumi.jpg" alt={t('Oznaka 205/55 R16 na boku gume')} width={960} height={284} />
                <span>{t('Dimenzija i DOT su na boku gume. DOT 2323 je 23. sedmica 2023. Gume starije od {} godina mogu se samo pokloniti.', najviseGodina)}</span>
              </div>
            )}
            <label className="polje">{t('Naslov')}<input name="naslov" placeholder={t('npr. Michelin Alpin 6 205/55 R16')} required /></label>
            <div className="polja">
              {vrsta === 'gume' && (
                <>
                  <label className="polje">
                    {t('Godina iz DOT-a')}
                    <input name="dot" type="number" min="1980" max={new Date().getFullYear()} placeholder={t('npr. {}', '2023')} required />
                  </label>
                  <label className="polje">
                    {t('Dubina šare (mm)')}
                    <input name="sara" type="number" min="0" max="20" step="any" placeholder={t('npr. {}', 6)} required />
                  </label>
                </>
              )}
              {ostalaPolja.map((kljuc) => (
                <label key={vrsta + kljuc} className="polje">
                  {t(nazivi[kljuc])}
                  {kvacice.includes(kljuc) ? (
                    <select name={kljuc} required><option value="">{t('Izaberi')}</option>{opcije(oglasi, vrsta, kljuc).map((o) => <option key={o} value={o}>{t(o)}</option>)}</select>
                  ) : (
                    <input name={kljuc} placeholder={t('npr. {}', opcije(oglasi, vrsta, kljuc)[0])} required={obavezna.includes(kljuc)} />
                  )}
                </label>
              ))}
            </div>
            <label className="polje">{t('Opis')}<textarea name="opis" rows={4} defaultValue={napomena} placeholder={t('Stanje, oštećenja, sa kojeg auta su skinute...')} /></label>
          </fieldset>

          <fieldset className="korak" disabled={korak !== 3}>
            <h2>{t('Slike')}</h2>
            <IzborSlika vise opis={t('Prva slika je naslovna. Slikaj i šaru izbliza i DOT oznaku.')} promjena={setSlike} />
          </fieldset>

          <fieldset className="korak" disabled={korak !== 4}>
            <h2>{t('Cijena i kontakt')}</h2>
            {poklon && <p>{t(podaci.namjera === 'Poklanjam' ? 'Poklanjaš, pa cijena ne treba.' : 'Guma je za reciklažu, pa se poklanja. Cijena ne treba.')}</p>}
            <div className="polja">
              {!poklon && <label className="polje">{t('Cijena (KM)')}<input name="cijena" type="number" min="1" required /></label>}
              <label className="polje">{t('Grad')}<input name="grad" defaultValue={grad} placeholder={t('npr. {}', 'Sarajevo')} required /></label>
              <label className="polje">{t('Telefon')}<input name="telefon" type="tel" pattern="[0-9+ \-\/]{6,20}" defaultValue={telefon} placeholder="06x xxx xxx" required /></label>
            </div>
            {!poklon && (
              <div>
                {dodatno.map((tekst) => (
                  <label key={tekst} className="kvacica"><input type="checkbox" name={tekst} /> {t(tekst)}</label>
                ))}
              </div>
            )}
          </fieldset>

          {greska && <p role="alert" className="ocjena upozorenje"><Ikona ime="trokut" />{t(greska)}</p>}

          <div className="forma-dno">
            <button type="button" className="dugme-okvir" disabled={korak === 1} onClick={() => idiNaKorak(korak - 1)}>{t('Nazad')}</button>
            <button className="dugme" disabled={ceka}>{t(korak === 4 ? 'Objavi oglas' : 'Dalje')}</button>
          </div>
        </form>

        <aside className="pregled">
          <strong>{t('Ovako će izgledati tvoj oglas')}</strong>
          <div inert><KarticaOglasa oglas={oglas} /></div>
          <span className="sitno">{t('Objavljuješ kao {}.', ime)} {t('Kupci ti se javljaju: {}.', t(kontakt).toLowerCase())} {t('Oglas je besplatan.')}</span>
        </aside>
      </div>
    </main>
  );
}
