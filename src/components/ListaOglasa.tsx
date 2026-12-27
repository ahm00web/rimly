import { Link, useSearchParams } from 'react-router';
import { useState } from 'react';
import { filteri, kvacice, nadjiModel, nadjiOglase, najmanje, nazivi, opcije, type Stranica } from '@/lib/filteri';
import { kategorije, nijeZaCestu } from '@/lib/oglasi';
import { usePodaci } from '@/Podaci';
import { useT } from './Jezik';
import KarticaOglasa from './KarticaOglasa';

const PO_STRANI = 12;

export default function ListaOglasa({ stranica, naziv }: { stranica: Stranica; naziv: string }) {
  const t = useT();
  const oglasi = usePodaci().oglasi.filter((o) => !nijeZaCestu(o)); // stare gume su na /stare-gume
  const [otvoreno, setOtvoreno] = useState(false); // filteri na mobitelu

  // Sve sto je izabrano stoji u adresi, npr. /gume?sirina=205&sezona=Zimske
  const [adresa, setAdresa] = useSearchParams();
  const izabrano = [...adresa].filter(([kljuc, vrijednost]) => Object.hasOwn(nazivi, kljuc) && vrijednost); // parovi ['sirina', '205']
  const rezultati = nadjiOglase(oglasi, stranica, adresa); // najnoviji prvi
  if (adresa.get('poredaj') === 'cijena') rezultati.sort((a, b) => a.cijena - b.cijena);
  const auto = nadjiModel(adresa.get('auto') ?? adresa.get('q') ?? '');
  const strana = Number(adresa.get('strana') ?? 1);
  const brojStrana = Math.ceil(rezultati.length / PO_STRANI);

  function upisi(kljuc: string, vrijednosti: string[]) {
    const nova = new URLSearchParams(adresa);
    nova.delete('strana'); // sa novim filterom lista krece od pocetka
    nova.delete(kljuc);
    for (const v of vrijednosti) if (v) nova.append(kljuc, v);
    setAdresa(nova, { replace: true });
  }

  // Ako je opcija vec izabrana iskljuci je, inace je dodaj
  function promijeni(kljuc: string, opcija: string) {
    const stare = adresa.getAll(kljuc);
    upisi(kljuc, stare.includes(opcija) ? stare.filter((v) => v !== opcija) : [...stare, opcija]);
  }

  function idiNaStranu(broj: number) {
    upisi('strana', [String(broj)]);
    window.scrollTo(0, 0);
  }

  return (
    <main className="sirina stranica">
      <div className="putanja-red">
        <nav className="putanja" aria-label={t('Putanja')}>
          <Link to="/">{t('Početna')}</Link>
          <span aria-hidden="true">/</span>
          <h1>{t(naziv)}</h1>
        </nav>
        <button type="button" className="dugme-okvir samo-mobitel" onClick={() => setOtvoreno(true)}>
          {t('Filteri')}{izabrano.length > 0 && ` (${izabrano.length})`}
        </button>
      </div>

      {izabrano.length > 0 && (
        <div className="red izabrani">
          {izabrano.map(([kljuc, v]) => (
            <button key={kljuc + v} type="button" className="pilula" aria-label={t('Ukloni {}: {}', t(nazivi[kljuc]), t(v))} onClick={() => promijeni(kljuc, v)}>
              {t(nazivi[kljuc])}: {t(v)} <span aria-hidden="true">×</span>
            </button>
          ))}
          <Link to={`/${stranica}`}>{t('Očisti sve')}</Link>
        </div>
      )}

      {auto && (
        <p className="o-autu">
          {t('{} ({}) fabrički ide na {}, felge {}.', auto.naziv, t(auto.godine), auto.dimenzije.join(', '), auto.raspon)} {auto.napomena && t(auto.napomena)} {t('Prije kupovine uporedi s oznakom na svojoj gumi.')}
        </p>
      )}

      <div className="lista-raspored">
        <aside className={otvoreno ? 'filteri otvoreno' : 'filteri'} aria-label={t('Filteri')}>
          <div className="filteri-vrh samo-mobitel">
            <h2>{t('Filteri')}</h2>
            <button type="button" aria-label={t('Zatvori filtere')} onClick={() => setOtvoreno(false)}>×</button>
          </div>

          <nav className="izbor-kategorije" aria-label={t('Kategorije')}>
            {kategorije.map((k) => (
              <Link key={k.id} to={`/${k.id}`} aria-current={k.id === stranica ? 'page' : undefined}>{t(k.naziv)}</Link>
            ))}
          </nav>

          <label className="polje">
            {t('Poredaj')}
            <select value={adresa.get('poredaj') ?? ''} onChange={(e) => upisi('poredaj', [e.target.value])}>
              <option value="">{t('Prvo najnovije')}</option>
              <option value="cijena">{t('Prvo najjeftinije')}</option>
            </select>
          </label>

          {filteri[stranica].map((kljuc) =>
            kvacice.includes(kljuc) ? (
              <fieldset key={kljuc}>
                <legend>{t(nazivi[kljuc])}</legend>
                {opcije(oglasi, stranica, kljuc).map((o) => (
                  <label key={o} className="kvacica">
                    <input type="checkbox" checked={adresa.getAll(kljuc).includes(o)} onChange={() => promijeni(kljuc, o)} />
                    {t(o)}
                  </label>
                ))}
              </fieldset>
            ) : (
              <label key={kljuc} className="polje">
                {t(nazivi[kljuc])}
                <select value={adresa.get(kljuc) ?? ''} onChange={(e) => upisi(kljuc, [e.target.value])}>
                  <option value="">{t('Sve')}</option>
                  {opcije(oglasi, stranica, kljuc).map((o) => (
                    <option key={o} value={o}>{najmanje.includes(kljuc) ? t('od {}', o) : t(o)}</option>
                  ))}
                </select>
              </label>
            ),
          )}

          <button type="button" className="dugme samo-mobitel" onClick={() => { setOtvoreno(false); window.scrollTo(0, 0); }}>
            {t('Prikaži oglase')} ({rezultati.length})
          </button>
        </aside>

        <div className="lista">
          {rezultati.slice((strana - 1) * PO_STRANI, strana * PO_STRANI).map((o) => <KarticaOglasa key={o.id} oglas={o} />)}

          {rezultati.length === 0 && <p className="cijeli-red">{t('Nema oglasa za ovu pretragu. Ukloni neki filter pa probaj ponovo.')}</p>}

          {brojStrana > 1 && (
            <nav className="stranice cijeli-red" aria-label={t('Stranice')}>
              <button type="button" className="dugme-okvir" disabled={strana === 1} onClick={() => idiNaStranu(strana - 1)}>{t('Nazad')}</button>
              {t('{} od {}', strana, brojStrana)}
              <button type="button" className="dugme-okvir" disabled={strana === brojStrana} onClick={() => idiNaStranu(strana + 1)}>{t('Dalje')}</button>
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
