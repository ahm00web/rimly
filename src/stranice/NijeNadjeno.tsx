import { Link } from 'react-router';
import { useT } from '@/components/Jezik';

export default function NijeNadjeno() {
  const t = useT();

  return (
    <main className="sirina stranica nije-nadjeno">
      <title>{`${t('Ova stranica ne postoji')} | Rimly`}</title>
      <h1>{t('Ova stranica ne postoji')}</h1>
      <p>{t('Oglas je možda obrisan ili adresa nije tačna.')}</p>
      <Link to="/oglasi" className="dugme">{t('Pogledaj sve oglase')}</Link>
    </main>
  );
}
