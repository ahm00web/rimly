import { Link } from 'react-router';
import { jePoklon, kratkiOpis, type Oglas } from '@/lib/oglasi';
import { useT } from './Jezik';
import OcjenaGume from './OcjenaGume';
import Sacuvaj from './Sacuvaj';

// Kartica oglasa, ista na svim stranicama
export default function KarticaOglasa({ oglas }: { oglas: Oglas }) {
  const t = useT();
  const poklon = jePoklon(oglas);

  return (
    <article className="kartica">
      <div className="kartica-vrh">
        <span className="sitno">{t(oglas.stanje)} · {oglas.grad}</span>
        <Sacuvaj id={oglas.id} />
      </div>
      <img src={oglas.naslovna} alt="" width={800} height={600} />
      <div className="kartica-dno">
        <Link to={`/oglas/${oglas.id}`}>
          {t(oglas.naslov)}
          <span className="sitno">{kratkiOpis(oglas, t)}</span>
          {oglas.kategorija === 'gume' && <OcjenaGume osobine={oglas.osobine} />}
        </Link>
        <div className="cijena">
          {poklon ? t('Poklanja se') : `${oglas.cijena} KM`}
          <span className="sitno">{t(poklon ? '{} kom.' : 'za {} kom.', oglas.osobine.kom)}</span>
        </div>
      </div>
    </article>
  );
}
