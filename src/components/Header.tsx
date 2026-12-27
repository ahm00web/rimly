import { Link, useLocation, useNavigate } from 'react-router';
import { usePodaci } from '@/Podaci';
import { kategorije } from '@/lib/oglasi';
import Avatar from './Avatar';
import Ikona from './Ikone';
import { useJezik, useT } from './Jezik';

export default function Header() {
  const t = useT();
  const { profil } = usePodaci();
  const putanja = useLocation().pathname;
  const idiNa = useNavigate();
  const uKupovini = /^\/(oglasi|oglas|gume|felge|ratkape)(\/|$)/.test(putanja); // pretraga oglasa se vidi samo kad se kupuje

  function trazi(forma: FormData) {
    idiNa(`/oglasi?q=${encodeURIComponent(String(forma.get('q')))}`);
  }

  return (
    <header className="header">
      <div className="sirina header-red">
        <Link to="/" className="logo">
          <img src="/slike/logo.svg" alt="Rimly" width={1246} height={252} />
        </Link>

        {!profil ? (
          <div className="header-desno"><IzborJezika /></div>
        ) : putanja === '/objavi' ? (
          <Link to="/">{t('Odustani')}</Link>
        ) : (
          <>
            <nav className="header-nav" aria-label={t('Glavni meni')}>
              <Link to="/provjera" aria-current={putanja === '/provjera' ? 'page' : undefined}>{t('Provjeri gume')}</Link>
              <Link to="/stare-gume" aria-current={putanja === '/stare-gume' ? 'page' : undefined}>{t('Stare gume')}</Link>
              {/* details: browser sam otvori i zatvori meni na klik. onBlur ga zatvori kad korisnik klikne negdje drugo. */}
              <details className="kupovina" onClick={(e) => (e.target as Element).closest('a') && e.currentTarget.removeAttribute('open')} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.currentTarget.removeAttribute('open')}>
                <summary>{t('Kupovina')}<Ikona ime="dolje" /></summary>
                <div className="kupovina-meni">
                  {kategorije.map((k) => (
                    <Link key={k.id} to={`/${k.id}`} aria-current={putanja === `/${k.id}` ? 'page' : undefined}>{t(k.id === 'gume' ? 'Sigurne gume' : k.naziv)}</Link>
                  ))}
                  <Link to="/objavi">{t('Objavi oglas')}</Link>
                </div>
              </details>
            </nav>
            {uKupovini && <form action={trazi} className="trazilica" role="search">
              <input name="q" aria-label={t('Pretraga')} placeholder="205/55 R16" />
              <button aria-label={t('Traži')}><Ikona ime="lupa" /></button>
            </form>}
            <div className="header-desno">
              <nav className="header-nav" aria-label={t('Tvoji oglasi i pomoć')}>
                <Link to="/sacuvano" title={t('Sačuvano')}><Ikona ime="srce" /></Link>
                <Link to="/pomoc" title={t('Pomoć')}><Ikona ime="pomoc" /></Link>
              </nav>
              <IzborJezika />
              <Link to="/profil" className="header-profil" title={t('Tvoj profil')}>
                <Avatar ime={profil.ime} izgled={profil.avatar} />
                <span>{profil.ime}</span>
              </Link>
              <Link to="/profil#garaza" className="dugme samo-racunar">{t('Moje gume')}</Link>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

function IzborJezika() {
  const { jezik, setJezik } = useJezik();

  return (
    <div className="jezik">
      <button type="button" lang="bs" aria-pressed={jezik === 'bs'} title="Bosanski" onClick={() => setJezik('bs')}>BIH</button>
      <button type="button" lang="en" aria-pressed={jezik === 'en'} title="English" onClick={() => setJezik('en')}>ENG</button>
    </div>
  );
}
