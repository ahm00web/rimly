import { Link, useParams } from 'react-router';
import Avatar from '@/components/Avatar';
import CrtezNamjene from '@/components/CrtezNamjene';
import Galerija from '@/components/Galerija';
import { useDatum, useT } from '@/components/Jezik';
import KarticaOglasa from '@/components/KarticaOglasa';
import Podijeli from '@/components/Podijeli';
import ProvjeraGume from '@/components/ProvjeraGume';
import Sacuvaj from '@/components/Sacuvaj';
import { nazivi } from '@/lib/filteri';
import { jePoklon, kategorije, kratkiOpis, zaPoziv, nijeZaCestu, type Oglas } from '@/lib/oglasi';
import { usePodaci } from '@/Podaci';
import NijeNadjeno from './NijeNadjeno';

// Pitanje koje kupac lako zaboravi, ide u WhatsApp poruku
const pitanja = {
  gume: 'Možeš li poslati sliku DOT oznake? Ima li zakrpa?',
  felge: 'Da li je bilo varenja ili ispravljanja?',
  ratkape: 'Da li su sve kopče cijele?',
};

// Po ovome znamo da su dva oglasa iste dimenzije
function dimenzija({ osobine }: Oglas) {
  return [osobine.sirina, osobine.visina, osobine.promjer, osobine.raspon].join();
}

export default function OglasStranica() {
  const t = useT();
  const datum = useDatum();
  const { oglasi, profil } = usePodaci();
  const { id } = useParams();
  const oglas = oglasi.find((o) => o.id === Number(id));
  if (!oglas || !profil) return <NijeNadjeno />;

  const kategorija = kategorije.find((k) => k.id === oglas.kategorija)!;
  const slicni = oglasi
    .filter((o) => o.id !== oglas.id && o.kategorija === oglas.kategorija)
    .filter((o) => (nijeZaCestu(oglas) ? nijeZaCestu(o) : dimenzija(o) === dimenzija(oglas) && !jePoklon(o))) // uz staru gumu idu druge stare gume
    .slice(0, 4);
  const poklon = jePoklon(oglas);
  const pozdrav = t('Zdravo, ja sam {}. Zanima me oglas:', `${profil.ime} ${profil.prezime}`);
  const pitanje = t(poklon ? 'Kad mogu doći po to?' : pitanja[oglas.kategorija]);
  const poruka = encodeURIComponent(`${pozdrav} ${t(oglas.naslov)} ${oglas.oznake[0] ?? ''}. ${pitanje}`);

  return (
    <main className="sirina stranica">
      <title>{`${t(oglas.naslov)} ${oglas.oznake[0] ?? ''} | Rimly`}</title>
      <nav className="putanja" aria-label={t('Putanja')}>
        <Link to="/">{t('Početna')}</Link><span aria-hidden="true">/</span>
        {nijeZaCestu(oglas) ? <Link to="/stare-gume">{t('Stare gume')}</Link> : <Link to={`/${kategorija.id}`}>{t(kategorija.naziv)}</Link>}<span aria-hidden="true">/</span>
        <span>{t(oglas.naslov)}</span>
      </nav>

      <div className="oglas-raspored">
        <Galerija slike={oglas.slike.length > 0 ? oglas.slike : [oglas.naslovna]} naslov={t(oglas.naslov)} />

        <aside className="oglas-strana">
          <div className="kutija">
            <div className="oglas-red">
              <span className="sitno">{t(oglas.stanje)} · {oglas.grad}</span>
              <Sacuvaj id={oglas.id} />
            </div>
            <h1>{t(oglas.naslov)}</h1>
            <p className="sitno">{kratkiOpis(oglas, t)}</p>
            <div className="oglas-red oglas-cijena">
              <strong>{poklon ? t('Poklanja se') : `${oglas.cijena} KM`}</strong>
              <span className="sitno">{t(poklon ? '{} kom.' : 'za {} kom.', oglas.osobine.kom)}</span>
            </div>
            <div className="oglas-dugmad">
              {oglas.kontakt !== 'Samo poziv' && <a href={`https://wa.me/${zaPoziv(oglas.telefon)}?text=${poruka}`} className="dugme">{t('Poruka')}</a>}
              {oglas.kontakt !== 'Samo poruka' && <a href={`tel:+${zaPoziv(oglas.telefon)}`} className="dugme-okvir">{t('Pozovi')}</a>}
            </div>
            <div className="oglas-red">
              <span className="sitno">{t('Objavljeno {}', datum(oglas.objavljeno))}</span>
              <Podijeli naslov={t(oglas.naslov)} />
            </div>
          </div>

          {oglas.kategorija === 'gume' && (
            <ProvjeraGume osobine={oglas.osobine}>
              <p className="sitno">{t('Prema podacima prodavača.')} <Link to="/pomoc#oznaka">{t('Gdje piše DOT?')}</Link></p>
            </ProvjeraGume>
          )}

          <div className="kutija prodavac">
            <Avatar />
            <div>
              <strong>{oglas.prodavac}</strong>
              <p className="sitno">{oglas.telefon}</p>
            </div>
          </div>

          {nijeZaCestu(oglas) ? (
            <div className="kutija">
              <strong>{t('Ne stavljaj na auto. Može poslužiti za:')}</strong>
              <ul className="namjene-male">
                {(oglas.osobine.namjena ?? 'Reciklaža').split(', ').map((n) => <li key={n}><CrtezNamjene naziv={n} />{t(n)}</li>)}
              </ul>
            </div>
          ) : (
            <div className="kutija">
              <strong>{t('Savjeti za sigurnu kupovinu')}</strong>
              <p>
                {t(oglas.kategorija === 'gume' ? 'Pogledaj gume uživo i provjeri DOT oznaku i dubinu šare.' : 'Pogledaj robu uživo i provjeri da li odgovara tvom autu.')}{' '}
                {t('Ne plaćaj unaprijed nepoznatim prodavačima.')}
              </p>
            </div>
          )}
        </aside>

        <div className="oglas-detalji">
          {oglas.opis && (
            <>
              <h2>{t('Opis')}</h2>
              <p className="opis">{oglas.opis}</p>
            </>
          )}

          <h2>{t('Specifikacije')}</h2>
          <dl className="specifikacije">
            {Object.entries(oglas.osobine).filter(([kljuc]) => kljuc !== 'namjena').map(([kljuc, vrijednost]) => (
              <div key={kljuc}>
                <dt>{t(nazivi[kljuc] ?? kljuc)}</dt>
                <dd>{t(vrijednost)}</dd>
              </div>
            ))}
          </dl>

          {oglas.vozila && (
            <>
              <h2>{t('Odgovara za vozila')}</h2>
              <div className="red">{oglas.vozila.map((v) => <span key={v} className="oznaka">{v}</span>)}</div>
              <p className="sitno">{t('Okvirno, prema dimenziji. Koje dimenzije smiju na tvoj auto određuje proizvođač, pogledaj uputstvo auta.')}</p>
            </>
          )}
        </div>
      </div>

      {slicni.length > 0 && (
        <section className="sekcija">
          <h2>{t('Slični oglasi')}</h2>
          <div className="kartice">{slicni.map((o) => <KarticaOglasa key={o.id} oglas={o} />)}</div>
        </section>
      )}
    </main>
  );
}
