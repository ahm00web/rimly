import { useParams } from 'react-router';
import { useT } from '@/components/Jezik';
import ListaOglasa from '@/components/ListaOglasa';
import type { Stranica } from '@/lib/filteri';
import { kategorije } from '@/lib/oglasi';
import NijeNadjeno from './NijeNadjeno';

// Ova stranica radi za /felge, /gume, /ratkape i /oglasi (svi oglasi)
export default function Kategorija() {
  const t = useT();
  const { kategorija } = useParams();
  const naziv = kategorija === 'oglasi' ? 'Svi oglasi' : kategorije.find((k) => k.id === kategorija)?.naziv;
  if (!naziv) return <NijeNadjeno />;

  return (
    <>
      <title>{`${t(naziv)} | Rimly`}</title>
      <ListaOglasa stranica={kategorija as Stranica} naziv={naziv} />
    </>
  );
}
