import { Link, useLocation } from 'react-router';
import Ikona from './Ikone';
import { useT } from './Jezik';

// Meni na dnu ekrana, vidi se samo na mobitelu
export default function DonjiMeni() {
  const t = useT();
  const putanja = useLocation().pathname;
  const kategorija = ['/oglasi', '/felge', '/gume', '/ratkape'].includes(putanja);

  // Na oglasu su na dnu dugmad Pozovi i Poruka, a na objavi koraci
  if (putanja.startsWith('/oglas/') || putanja === '/objavi') return null;

  return (
    <nav className="donji-meni" aria-label={t('Donji meni')}>
      <Link to="/" className={putanja === '/' ? 'aktivno' : ''}><Ikona ime="kuca" />{t('Početna')}</Link>
      <Link to="/stare-gume" className={putanja === '/stare-gume' ? 'aktivno' : ''}><Ikona ime="reciklaza" />{t('Stare gume')}</Link>
      <Link to="/provjera" className="donji-plus"><span><Ikona ime="stit" /></span>{t('Provjeri')}</Link>
      <Link to="/gume" className={kategorija ? 'aktivno' : ''}><Ikona ime="mreza" />{t('Kupovina')}</Link>
      <Link to="/profil#garaza" className={putanja === '/profil' ? 'aktivno' : ''}><Ikona ime="osoba" />{t('Moje gume')}</Link>
    </nav>
  );
}
