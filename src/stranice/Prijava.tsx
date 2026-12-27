import { Link, Navigate, useLocation } from 'react-router';
import { posalji } from '@/api';
import Ikona from '@/components/Ikone';
import { useT } from '@/components/Jezik';
import { usePodaci } from '@/Podaci';
import useSlanje from '@/useSlanje';

// Izlazi svaki put, osim ako je korisnik pri zadnjoj prijavi oznacio "Zapamti me"
export default function Prijava() {
  const t = useT();
  const { profil, osvjezi } = usePodaci();
  const nazad = useLocation().state?.nazad ?? '/';
  const [greska, naSlanje, ceka] = useSlanje(
    (forma) => posalji('POST', '/prijava', Object.fromEntries(forma)),
    () => {
      localStorage.setItem('imaProfil', 'da');
      sessionStorage.setItem('prijavljen', 'da');
      osvjezi();
    },
  );

  if (profil) return <Navigate to={nazad} replace />;

  return (
    <main className="hero prijava">
      <title>{`${t('Prijava')} | Rimly`}</title>
      <div className="sirina hero-red">
        <div className="hero-tekst">
          <h1>{t('Jesu li tvoje gume još sigurne?')}</h1>
          <p>{t('U garaži te čekaju tvoje gume i njihova ocjena.')}</p>
        </div>

        <div className="brza">
          <h2>{t('Prijava')}</h2>
          <form onSubmit={naSlanje} className="korak">
            <label className="polje">{t('Email ili korisničko ime')}<input name="ident" maxLength={60} autoComplete="username" autoCapitalize="none" required /></label>
            <label className="polje">{t('Šifra')}<input name="sifra" type="password" autoComplete="current-password" required /></label>
            <label className="kvacica"><input name="zapamti" type="checkbox" /> {t('Zapamti me')}</label>
            {greska && <p role="alert" className="ocjena upozorenje"><Ikona ime="trokut" />{t(greska)}</p>}
            <button className="dugme" disabled={ceka}>{t('Prijavi se')}</button>
          </form>
          <p className="sitno">{t('Nemaš profil?')} <Link to="/registracija">{t('Registruj se')}</Link></p>
        </div>
      </div>
    </main>
  );
}
