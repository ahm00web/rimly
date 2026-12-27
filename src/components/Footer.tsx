import { Link } from 'react-router';
import { kontakti } from '@/lib/oglasi';
import { useJezik, useT } from './Jezik';

export default function Footer() {
  const t = useT();
  const engleski = useJezik().jezik === 'en';

  return (
    <footer className="footer">
      <div className="sirina">
        <p className="footer-naslov">{engleski ? <>Saf<span>e</span> tri<span>p.</span></> : <>Sreta<span>n</span> pu<span>t.</span></>}</p>
        <p>{t('Sigurne gume na cestu, stare u drugu namjenu.')}</p>

        <div className="footer-kolone">
          <div>
            <h2>{t('Kontakt')}</h2>
            {kontakti.map((k) => (
              <div key={k.ime}>
                <a href={`tel:+${k.telefon}`}><strong>{k.ime}</strong> {k.broj}</a>
                <a href={`mailto:${k.email}`}>{k.email}</a>
              </div>
            ))}
          </div>
          <nav aria-label={t('Gume')}>
            <h2>{t('Gume')}</h2>
            <Link to="/provjera">{t('Provjeri gume')}</Link>
            <Link to="/stare-gume">{t('Stare gume')}</Link>
            <Link to="/pokloni">{t('Pokloni gume')}</Link>
            <Link to="/gume">{t('Kupi sigurne')}</Link>
          </nav>
          <nav aria-label={t('Pomoć')}>
            <h2>{t('Pomoć')}</h2>
            <Link to="/pomoc#oznaka">{t('Oznaka na gumi')}</Link>
            <Link to="/pomoc#kupovina">{t('Sigurna kupovina')}</Link>
            <Link to="/pomoc#pravila">{t('Pravila korištenja')}</Link>
            <Link to="/privatnost">{t('Privatnost')}</Link>
          </nav>
        </div>

        {/* Tocak viri iz dna, footer mu odsijece donji dio */}
        <img src="/slike/tocak-velik.webp" alt="" width={1500} height={1500} className="tocak" />
      </div>
    </footer>
  );
}
