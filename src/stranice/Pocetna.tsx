import { Link } from 'react-router';
import { useT } from '@/components/Jezik';
import KarticaOglasa from '@/components/KarticaOglasa';
import MojaGuma from '@/components/MojaGuma';
import Namjene from '@/components/Namjene';
import OcjenaGume from '@/components/OcjenaGume';
import { jePoklon, nijeZaCestu } from '@/lib/oglasi';
import { jeZima, najmanjeSare, najviseGodina, ocijeniGumu } from '@/lib/sigurnost';
import { usePodaci } from '@/Podaci';

// Redoslijed prati put jedne gume: provjeri je, prati je u garazi, daj joj drugu namjenu, a tek onda kupi drugu
export default function Pocetna() {
  const t = useT();
  const { oglasi } = usePodaci();
  const stare = oglasi.filter(nijeZaCestu);
  const komada = stare.reduce((zbir, o) => zbir + (parseInt(o.osobine.kom) || 1), 0);
  const sigurne = oglasi.filter((o) => o.kategorija === 'gume' && !jePoklon(o) && ocijeniGumu(o.osobine) === 'Ispravna');

  return (
    <main>
      <title>{t('Rimly: jesu li tvoje gume sigurne?')}</title>
      <MojaGuma />
      {jeZima() && <p className="traka">{t('Zimska oprema je obavezna od 1. novembra do 1. aprila. Za sigurnu vožnju Rimly traži bar {} mm šare na zimskoj gumi.', najmanjeSare.Zimske)}</p>}

      <TvojeGume />

      <section className="stare">
        <div className="sirina stare-sadrzaj">
          <div className="stare-uvod">
            <h2>{t('Stara guma ne mora na otpad')}</h2>
            <div>
              <p>{t('Na Rimlyju se sada poklanja {} starih guma. Izaberi šta praviš i javi se vlasniku.', komada)}</p>
              <Link to="/pokloni" className="dugme-okvir">{t('Pokloni staru gumu')}</Link>
            </div>
          </div>
          <Namjene />
        </div>
      </section>

      <section className="sirina sekcija">
        <div className="najnoviji">
          <h2>{t('Trebaju ti druge gume?')}</h2>
          <Link to="/gume">{t('Sve gume')} <span aria-hidden="true">→</span></Link>
        </div>
        <p className="primjeri">{t('Guma koja nije za cestu se na Rimlyju ne može prodati. Ove su ocijenjene kao ispravne.')}</p>
        <div className="kartice">{sigurne.slice(0, 4).map((o) => <KarticaOglasa key={o.id} oglas={o} />)}</div>
        <p className="jos-prodaja">{t('Imaš višak?')} <Link to="/objavi">{t('Prodaj sigurne gume')}</Link>. {t('Tu su i')} <Link to="/felge">{t('Felge').toLowerCase()}</Link> {t('i')} <Link to="/ratkape">{t('Ratkape').toLowerCase()}</Link>. <span className="sitno">{t('Rimly je studentski projekat, pa su neki oglasi primjeri.')}</span></p>
      </section>
    </main>
  );
}

// Gume iz garaze s ocjenom i godinom do koje su dobre. Dok korisnik nema guma na profilu, ovog dijela nema.
function TvojeGume() {
  const t = useT();
  const { auta } = usePodaci();
  const gume = auta.flatMap((auto) => auto.gume.map((g) => ({ ...g, auto: auto.naziv })));
  if (gume.length === 0) return null;

  return (
    <section className="sirina sekcija moje-gume">
      <div className="najnoviji">
        <h2>{t('Tvoje gume')}</h2>
        <Link to="/profil#garaza">{t('Otvori garažu')} <span aria-hidden="true">→</span></Link>
      </div>
      <ul>
        {gume.map(({ id, auto, dimenzija, sezona, dot, sara }) => (
          <li key={id}>
            <strong>{auto}</strong>
            <span>{dimenzija}, {t(sezona).toLowerCase()}, {t('{} mm', Number(sara))}</span>
            <OcjenaGume osobine={{ dot, sara, sezona }} />
            {ocijeniGumu({ dot, sara, sezona }) === 'Nije za cestu' ? (
              <Link to={`/pokloni?dimenzija=${encodeURIComponent(dimenzija)}`}>{t('Pokloni za drugu namjenu')}</Link>
            ) : (
              <span className="sitno">{t('Po starosti dobre do {}.', String(Number(dot) + najviseGodina))}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
