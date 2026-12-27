import { Link, useSearchParams } from 'react-router';
import Ikona from '@/components/Ikone';
import { useT } from '@/components/Jezik';
import KarticaOglasa from '@/components/KarticaOglasa';
import Namjene from '@/components/Namjene';
import { nijeZaCestu } from '@/lib/oglasi';
import { usePodaci } from '@/Podaci';

// Gume koje vise nisu za cestu: za sta mogu posluziti, ko ih poklanja i ko ih mora uzeti
export default function StareGume() {
  const t = useT();
  const { oglasi } = usePodaci();
  const [adresa] = useSearchParams();
  const namjena = adresa.get('namjena'); // npr. /stare-gume?namjena=Saksija
  const lista = oglasi.filter(nijeZaCestu).filter((o) => !namjena || o.osobine.namjena?.split(', ').includes(namjena));

  return (
    <main>
      <title>{`${t('Stare gume')} | Rimly`}</title>
      <section className="stare">
        <div className="sirina stare-sadrzaj">
          <div className="stare-uvod">
            <h1>{t('Nije za cestu, ali ima drugu namjenu')}</h1>
            <div>
              <p>{t('Izaberi za šta ti treba guma i vidi ko je poklanja. Svoju staru gumu pokloni nekome kome će poslužiti.')}</p>
              <Link to="/pokloni" className="dugme-okvir">{t('Pokloni staru gumu')}</Link>
            </div>
          </div>
          <Namjene izabrana={namjena} />
        </div>
      </section>

      <section className="sirina sekcija">
        <div className="najnoviji">
          <h2>{namjena ? t('Poklanjaju se za: {}', t(namjena).toLowerCase()) : t('Poklanjaju se')}</h2>
          {namjena && <Link to="/stare-gume">{t('Pokaži sve')}</Link>}
        </div>
        <div className="kartice">
          {lista.map((o) => <KarticaOglasa key={o.id} oglas={o} />)}
          <Link to="/pokloni" className="kartica pokloni"><Ikona ime="plus" />{t('Pokloni svoje gume')}</Link>
        </div>
      </section>

      <section className="sirina dvije-kolone">
        <h2>{t('Niko je ne treba? Serviser je mora uzeti besplatno')}</h2>
        <div className="serviser">
          <p>{t('U Federaciji BiH serviser mora od tebe preuzeti stare gume bez naknade i predati ih ovlaštenom sakupljaču.')}</p>
          <p>{t('U Republici Srpskoj ih besplatno uzimaju serviser kad mijenjaš gume i reciklažno dvorište. U Brčkom pitaj vulkanizera ili komunalno preduzeće.')}</p>
          <p className="sitno">{t('Pravilnik o upravljanju otpadnim gumama, Službene novine Federacije BiH 94/21, član 13. Službeni glasnik Republike Srpske 16/22, članovi 11 i 12.')}</p>
        </div>
      </section>
    </main>
  );
}
