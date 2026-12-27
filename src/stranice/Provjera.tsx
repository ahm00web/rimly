import { Link } from 'react-router';
import Ikona from '@/components/Ikone';
import MojaGuma from '@/components/MojaGuma';
import { useT } from '@/components/Jezik';
import { istrosenaSara, najmanjeSare, najviseGodina, novaSara } from '@/lib/sigurnost';

export default function Provjera() {
  const t = useT();

  return (
    <main>
      <title>{`${t('Provjeri gume')} | Rimly`}</title>
      <MojaGuma />

      <div className="sirina dvije-kolone">
        <section>
          <h2>{t('Kako do tih brojeva')}</h2>
          <dl className="namjene">
            <div><dt>DOT</dt><dd>{t('Piše na boku gume. Zadnja četiri broja su sedmica i godina. 2323 znači 23. sedmica 2023.')} <Link to="/pomoc#oznaka">{t('Pogledaj na slici')}</Link></dd></div>
            <div><dt>{t('Dubina šare')}</dt><dd>{t('Izmjeri je mjeračem u glavnom žlijebu, na nekoliko mjesta. Upiši najmanji broj.')} {t('Nova ljetna guma ima {} mm, a zimska i cjelogodišnja {} mm.', novaSara.Ljetne, novaSara.Zimske)}</dd></div>
            <div><dt>{t('Nemaš mjerač?')}</dt><dd>{t('U žljebovima su mali mostovi, oznake TWI. Kad je šara u ravni s njima, ostalo je još {} mm i guma odavno nije za cestu.', istrosenaSara)}</dd></div>
          </dl>
        </section>
        <section>
          <h2>{t('Šta znači ocjena')}</h2>
          <dl className="namjene">
            <div><dt className="ocjena"><Ikona ime="stit" />{t('Ispravna')}</dt><dd>{t('Nema više od {} godina i ima dovoljno šare: {} mm zimska i cjelogodišnja, {} mm ljetna.', najviseGodina, najmanjeSare.Zimske, najmanjeSare.Ljetne)}</dd></div>
            <div><dt className="ocjena upozorenje"><Ikona ime="trokut" />{t('Uz upozorenje')}</dt><dd>{t('Ne zna se koliko je stara ili koliko ima šare, ili je ljetna guma, a zima je.')}</dd></div>
            <div><dt className="ocjena"><Ikona ime="reciklaza" />{t('Nije za cestu')}</dt><dd>{t('Starija je od {} godina ili ima premalo šare: ispod {} mm zimska i cjelogodišnja, ispod {} mm ljetna. Ne prodaje se, samo se', najviseGodina, najmanjeSare.Zimske, najmanjeSare.Ljetne)} <Link to="/stare-gume">{t('poklanja')}</Link>.</dd></div>
          </dl>
          <p className="sitno">{t('Ocjena gleda samo starost, šaru i sezonu. Pukotine i izbočine pregledaj sam ili kod vulkanizera. Rimlyjeve granice su strože od onih koje preporučuju Michelin, Continental i ADAC.')}</p>
        </section>
      </div>
    </main>
  );
}
