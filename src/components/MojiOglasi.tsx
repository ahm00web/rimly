import { Link } from 'react-router';
import { posalji } from '@/api';
import { jePoklon, type Oglas } from '@/lib/oglasi';
import { usePodaci } from '@/Podaci';
import { useDatum, useT } from './Jezik';

// Oglasi koje je objavio prijavljeni korisnik
export default function MojiOglasi() {
  const t = useT();
  const datum = useDatum();
  const { profil, oglasi, osvjezi } = usePodaci();
  const moji = oglasi.filter((o) => o.korisnik_id === profil?.id);

  async function obrisi(oglas: Oglas) {
    if (!confirm(t('Obrisati oglas {}?', oglas.naslov))) return;
    await posalji('DELETE', `/oglasi/${oglas.id}`);
    await osvjezi();
  }

  return (
    <section className="kutija garaza" aria-labelledby="moji-oglasi">
      <div className="najnoviji">
        <h2 id="moji-oglasi">{t('Moji oglasi')}</h2>
        <Link to="/objavi" className="dugme-okvir">+ {t('Objavi oglas')}</Link>
      </div>
      {moji.length === 0 && <p>{t('Još nisi objavio nijedan oglas.')}</p>}
      <ul className="moji-oglasi">
        {moji.map((o) => (
          <li key={o.id}>
            <Link to={`/oglas/${o.id}`}>{t(o.naslov)}</Link>
            <span>{jePoklon(o) ? t('Poklanja se') : `${o.cijena} KM`}</span>
            <span className="sitno">{datum(o.objavljeno)}</span>
            <button type="button" className="obrisi" onClick={() => obrisi(o)}>{t('Obriši')}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
