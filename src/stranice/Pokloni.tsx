import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { posalji } from '@/api';
import Ikona from '@/components/Ikone';
import IzborSlika, { type Slika } from '@/components/IzborSlika';
import { useT } from '@/components/Jezik';
import KarticaOglasa from '@/components/KarticaOglasa';
import { namjene } from '@/lib/namjene';
import type { Oglas } from '@/lib/oglasi';
import { usePodaci } from '@/Podaci';
import useSlanje from '@/useSlanje';

const naslovi: Record<string, string> = { 1: 'Stara guma', 2: 'Dvije stare gume', 3: 'Tri stare gume', 4: 'Četiri stare gume', '5+': 'Stare gume' };
const razlozi = ['Starije od 5 godina', 'Istrošena šara', 'Oštećene'];

// Forma samo za gume koje vise ne smiju na cestu. Obicni oglasi i pokloni dobrih guma su u app/objavi.
export default function Pokloni() {
  const t = useT();
  const { profil, osvjezi } = usePodaci();
  const { ime, grad, telefon } = profil!;
  const [adresa] = useSearchParams();
  const dimenzija = adresa.get('dimenzija') ?? ''; // link iz garaze je /pokloni?dimenzija=195/65 R15
  const [podaci, setPodaci] = useState<Record<string, string>>({ kom: '4', razlog: razlozi[0], grad, dimenzija });
  const [slika, setSlika] = useState<Slika>();
  const [gotovo, setGotovo] = useState(false);

  const [greska, naSlanje, ceka] = useSlanje(objavi, () => {
    osvjezi();
    setGotovo(true);
    window.scrollTo(0, 0);
  });

  // Od upisanog slozimo oglas, isti kao u lib/oglasi.ts
  const oglas: Oglas = {
    id: 0, // kartica u pregledu se ne moze kliknuti
    kategorija: 'gume',
    naslov: naslovi[podaci.kom],
    oznake: [podaci.dimenzija, t(podaci.razlog)].filter(Boolean),
    stanje: 'Polovno',
    cijena: 0,
    grad: podaci.grad || t('Grad'),
    objavljeno: '',
    naslovna: slika?.adresa ?? '/slike/bez-pozadine/stare-gume-205-55-16.webp', // nasa slika, dok korisnik ne doda svoju
    slike: [],
    opis: '',
    prodavac: ime,
    telefon,
    osobine: { kom: podaci.kom, razlog: podaci.razlog },
  };

  function zapamti(e: React.FormEvent<HTMLFormElement>) {
    setPodaci(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>);
  }

  function objavi(forma: FormData) {
    const [sirina, visina, promjer] = podaci.dimenzija.match(/\d+/g) ?? []; // 205/55 R16 -> 205, 55 i 16
    for (const [polje, vrijednost] of Object.entries({ kategorija: 'gume', naslov: naslovi[podaci.kom], cijena: '0', opis: podaci.napomena, sirina, visina, promjer })) forma.set(polje, vrijednost ?? '');
    forma.set('namjena', forma.getAll('namjena').join(', ')); // moze ih izabrati vise
    if (slika) forma.append('slike', slika.fajl);
    return posalji('POST', '/oglasi', forma);
  }

  return (
    <main className="poklon">
      <title>{`${t('Pokloni stare gume')} | Rimly`}</title>
      <section className="stare">
        <div>
          <h1>{t('Daj staroj gumi drugu namjenu')}</h1>
          <p>{t('Za gume koje više nisu za cestu, a nekome trebaju za dvorište, garažu ili reciklažu.')}</p>
          <div className="samo-racunar" inert><KarticaOglasa oglas={oglas} /></div>
        </div>
      </section>

      {gotovo ? (
        <section className="poklon-polja" role="status">
          <h2>{t('Hvala, {}.', ime)}</h2>
          <p>{t('Oglas je objavljen. Svoje oglase možeš obrisati na profilu.')}</p>
          <p>{t('Ako ti se žuri, serviser mora stare gume uzeti besplatno.')}</p>
          <Link to="/stare-gume" className="dugme">{t('Pogledaj šta se još poklanja')}</Link>
        </section>
      ) : (
        <form className="poklon-polja" onChange={zapamti} onSubmit={naSlanje}>
          <fieldset>
            <legend>{t('Koliko ih ima?')}</legend>
            <div className="red">
              {Object.keys(naslovi).map((broj) => (
                <label key={broj} className="pilula"><input type="radio" name="kom" value={broj} defaultChecked={broj === '4'} />{broj}</label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t('Zašto više nisu za cestu?')}</legend>
            <div className="red">
              {razlozi.map((razlog) => (
                <label key={razlog} className="pilula"><input type="radio" name="razlog" value={razlog} defaultChecked={razlog === razlozi[0]} />{t(razlog)}</label>
              ))}
            </div>
            <p className="sitno">{t('Možda su još dobre?')} <Link to="/provjera">{t('Provjeri gume')}</Link></p>
          </fieldset>

          <fieldset>
            <legend>{t('Za šta još mogu poslužiti?')}</legend>
            <div className="red">
              {namjene.map(({ naziv }) => (
                <label key={naziv} className="pilula"><input type="checkbox" name="namjena" value={naziv} />{t(naziv)}</label>
              ))}
            </div>
            <p className="sitno">{t('Guma iz koje viri žica ide samo na reciklažu.')}</p>
          </fieldset>

          <IzborSlika opis={t('Slikaj ih onako kako stoje, da se vidi koliko ih je.')} promjena={(slike) => setSlika(slike[0])} />
          <div className="polja">
            <label className="polje">{t('Dimenzija, ako se vidi')}<input name="dimenzija" defaultValue={dimenzija} placeholder={t('npr. {}', '205/55 R16')} /></label>
            <label className="polje">{t('Grad')}<input name="grad" defaultValue={grad} placeholder={t('npr. {}', 'Sarajevo')} required /></label>
            <label className="polje">{t('Telefon')}<input name="telefon" type="tel" pattern="[0-9+ \-\/]{6,20}" defaultValue={telefon} placeholder="06x xxx xxx" required /></label>
          </div>
          <label className="polje">{t('Napomena')}<textarea name="napomena" rows={3} placeholder={t('npr. dolazak po njih poslije 17 h')} /></label>
          <label className="kvacica"><input type="checkbox" required /> {t('Ove gume nisu za vožnju i ne tražim novac za njih.')}</label>
          {greska && <p role="alert" className="ocjena upozorenje"><Ikona ime="trokut" />{t(greska)}</p>}
          <button className="dugme" disabled={ceka}>{t('Pokloni gume')}</button>
        </form>
      )}
    </main>
  );
}
