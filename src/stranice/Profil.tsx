import { Link } from 'react-router';
import { posalji } from '@/api';
import Avatar from '@/components/Avatar';
import Garaza from '@/components/Garaza';
import Ikona from '@/components/Ikone';
import { useDatum, useT } from '@/components/Jezik';
import MojiOglasi from '@/components/MojiOglasi';
import Podesavanja from '@/components/Podesavanja';
import { usePodaci } from '@/Podaci';

export default function Profil() {
  const t = useT();
  const datum = useDatum();
  const { profil, odjavi } = usePodaci();
  if (!profil) return null;

  async function obrisi() {
    const greska = await posalji('DELETE', '/profil');
    if (greska) return alert(t(greska));
    localStorage.removeItem('imaProfil'); // opet krece od registracije
    await odjavi();
  }

  return (
    <main>
      <title>{`${t('Tvoj profil')} | Rimly`}</title>
      <section className="profil-vrh">
        <div className="sirina">
          <Avatar ime={profil.ime} izgled={profil.avatar} />
          <div>
            <h1>{profil.ime} {profil.prezime}</h1>
            <p>{t('Na Rimlyju od {}', datum(profil.napravljen))}</p>
          </div>
          <div className="red">
            <Link to="/sacuvano" className="dugme-okvir"><Ikona ime="srce" />{t('Sačuvani oglasi')}</Link>
            <button type="button" className="dugme-okvir" onClick={odjavi}>{t('Odjavi se')}</button>
          </div>
        </div>
      </section>

      <div className="sirina stranica objavi-raspored">
        <Garaza />
        <MojiOglasi />
        <Podesavanja />

        <aside className="pregled">
          <details className="kutija">
            <summary>{t('Obriši profil')}</summary>
            <p>{t('Podaci, auta i oglasi se brišu i ne mogu se vratiti.')}</p>
            <div><button type="button" className="dugme-okvir" onClick={obrisi}>{t('Da, obriši')}</button></div>
          </details>
        </aside>
      </div>
    </main>
  );
}
