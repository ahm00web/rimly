import { useT } from '@/components/Jezik';
import KarticaOglasa from '@/components/KarticaOglasa';
import { usePodaci } from '@/Podaci';

export default function Sacuvano() {
  const t = useT();
  const { oglasi } = usePodaci();
  const lista = oglasi.filter((o) => localStorage.getItem(`oglas-${o.id}`)); // srce na kartici ih upise, vidi components/Sacuvaj.tsx

  return (
    <main className="sirina stranica">
      <title>{`${t('Sačuvani oglasi')} | Rimly`}</title>
      <h1>{t('Sačuvani oglasi')}</h1>
      {lista.length === 0 ? (
        <p>{t('Ovdje nema ničega. Klikni srce na oglasu koji ti se sviđa.')}</p>
      ) : (
        <div className="lista">{lista.map((o) => <KarticaOglasa key={o.id} oglas={o} />)}</div>
      )}
    </main>
  );
}
