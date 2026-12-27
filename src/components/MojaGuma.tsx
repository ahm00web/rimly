import { useState } from 'react';
import { Link } from 'react-router';
import { najmanjeSare, novaSara, ocijeniGumu } from '@/lib/sigurnost';
import CrtezGume from './CrtezGume';
import { useT } from './Jezik';
import OcjenaGume from './OcjenaGume';
import { RazloziOcjene } from './ProvjeraGume';

// Sta vozac treba uraditi poslije ocjene
const savjeti = {
  Ispravna: 'Možeš na cestu.',
  'Uz upozorenje': 'Pokaži je vulkanizeru prije puta.',
  'Nije za cestu': 'Ne vozi na njoj.',
};

// Provjera gume: lijevo se upisuje, a desno je guma s ocjenom. Stoji na vrhu pocetne i na /provjera.
export default function MojaGuma() {
  const t = useT();
  const [dot, setDot] = useState('');
  const [sezona, setSezona] = useState('Zimske');
  const [sara, setSara] = useState(String(novaSara.Zimske)); // krece od nove gume

  function promijeniSezonu(nova: string) {
    setSezona(nova);
    setSara(String(novaSara[nova])); // nova ljetna guma nema istu saru kao zimska
  }

  const godina = 2000 + Number(dot.slice(2)); // 2323 je 23. sedmica 2023.
  const sedmica = Number(dot.slice(0, 2));
  const ispravanDot = sedmica >= 1 && sedmica <= 53 && godina <= new Date().getFullYear();
  const osobine = { dot: ispravanDot ? String(godina) : '', sezona, sara };
  const ocjena = dot.length === 4 ? ocijeniGumu(osobine) : undefined; // dok DOT nije upisan nema ocjene

  return (
    <section className="hero">
      <div className="sirina provjera-gume">
        <div className="moja-guma">
          <h1>{t('Jesu li tvoje gume sigurne za cestu?')}</h1>
          <p>{t('Pročitaj DOT s boka gume, izmjeri šaru i odmah vidiš ocjenu.')} <Link to="/pomoc#oznaka">{t('Gdje piše DOT?')}</Link></p>
          <div className="polja">
            <label className="polje">{t('DOT, zadnja 4 broja')}<input value={dot} onChange={(e) => setDot(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={4} placeholder={t('npr. {}', '2323')} /></label>
            <label className="polje">
              {t('Sezona')}
              <select value={sezona} onChange={(e) => promijeniSezonu(e.target.value)}>
                {Object.keys(najmanjeSare).map((s) => <option key={s} value={s}>{t(s)}</option>)}
              </select>
            </label>
          </div>
          <div>
            <label className="polje">{t('Dubina šare: {} mm', sara)}<input type="range" min="0" max={novaSara[sezona]} value={sara} onChange={(e) => setSara(e.target.value)} /></label>
            <p className="mjere-sare"><span>{t('Smije se voziti do {} mm', najmanjeSare[sezona])}</span><span>{t('Nova guma: {} mm', novaSara[sezona])}</span></p>
          </div>
        </div>

        <CrtezGume dot={dot} sara={sara} ocjena={ocjena ?? ''}>
          {ocjena ? (
            <>
              <strong><OcjenaGume osobine={osobine} /></strong>
              <span>{t(savjeti[ocjena])}</span>
            </>
          ) : (
            <>
              <strong>{t('Upiši DOT')}</strong>
              <span>{t('Ako se ne može pročitati, bolje je ne voziti na toj gumi.')}</span>
            </>
          )}
        </CrtezGume>

        {ocjena && (
          <div className="poslije-ocjene">
            <RazloziOcjene osobine={osobine} />
            <div className="red">
              {ocjena === 'Nije za cestu' ? (
                <>
                  <Link to="/stare-gume" className="dugme">{t('Za šta još može poslužiti')}</Link>
                  <Link to="/pokloni" className="dugme-okvir">{t('Pokloni je')}</Link>
                </>
              ) : (
                <>
                  <Link to="/profil#garaza" state={osobine} className="dugme">{t('Dodaj u garažu')}</Link>
                  {ocjena === 'Ispravna' && <Link to="/objavi" className="dugme-okvir">{t('Ne treba ti? Prodaj je')}</Link>}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
