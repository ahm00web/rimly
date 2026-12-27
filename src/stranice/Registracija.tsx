import { Link, Navigate, useLocation } from 'react-router';
import { posalji } from '@/api';
import Ikona from '@/components/Ikone';
import { useT } from '@/components/Jezik';
import PoljaKorisnika from '@/components/PoljaKorisnika';
import { usePodaci } from '@/Podaci';
import useSlanje from '@/useSlanje';

const zasto = [
  'Provjeriš jesu li tvoje gume još za cestu.',
  'Dobiješ podsjetnik kad gume postanu prestare.',
  'Staru gumu pokloniš nekome kome treba za drugu namjenu.',
];

// Prvo sto vidi onaj ko prvi put otvori Rimly
export default function Registracija() {
  const t = useT();
  const { profil, osvjezi } = usePodaci();
  const nazad = useLocation().state?.nazad ?? '/';
  const [greska, naSlanje, ceka] = useSlanje(
    (forma) => posalji('POST', '/registracija', Object.fromEntries(forma)),
    () => {
      localStorage.setItem('imaProfil', 'da'); // sljedeci put odmah nudimo prijavu
      sessionStorage.setItem('prijavljen', 'da');
      osvjezi();
    },
  );

  if (profil) return <Navigate to={nazad} replace />;

  return (
    <main className="hero prijava">
      <title>{`${t('Registracija')} | Rimly`}</title>
      <div className="sirina hero-red">
        <div className="hero-tekst">
          <h1>{t('Znaš li koliko su stare tvoje gume?')}</h1>
          <ul>{zasto.map((tekst) => <li key={tekst}><Ikona ime="kvacica" />{t(tekst)}</li>)}</ul>
        </div>

        <div className="brza">
          <h2>{t('Registracija')}</h2>
          <form onSubmit={naSlanje} className="korak">
            <PoljaKorisnika sifra={<label className="polje">{t('Šifra')}<input name="sifra" type="password" autoComplete="new-password" required /></label>} />
            {greska && <p role="alert" className="ocjena upozorenje"><Ikona ime="trokut" />{t(greska)}</p>}
            <button className="dugme" disabled={ceka}>{t('Napravi profil')}</button>
          </form>
          <p className="sitno">{t('Već imaš profil?')} <Link to="/prijava">{t('Prijavi se')}</Link>. <Link to="/privatnost">{t('Šta čuvamo i kako se briše')}</Link></p>
        </div>
      </div>
    </main>
  );
}
