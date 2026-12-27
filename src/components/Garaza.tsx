import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { posalji } from '@/api';
import Izbor from '@/components/Izbor';
import { useT } from '@/components/Jezik';
import Ikona from '@/components/Ikone';
import Padajuci from '@/components/Padajuci';
import OcjenaGume from '@/components/OcjenaGume';
import { modeli } from '@/lib/auta';
import { modeliZa, proizvodjaci } from '@/lib/vozila';
import { oglasiZaAuto } from '@/lib/filteri';
import { kalendar } from '@/lib/kalendar';
import type { Auto } from '@/lib/korisnik';
import { najviseGodina, ocijeniGumu } from '@/lib/sigurnost';
import { usePodaci } from '@/Podaci';
import useSlanje from '@/useSlanje';

// Auta korisnika i gume za svako. Na serveru je to server/garaza.ts
export default function Garaza() {
  const t = useT();
  const { auta } = usePodaci();

  // Napravi .ics fajl sa podsjetnicima, a kalendar na telefonu ili racunaru ga otvori
  function skiniPodsjetnik() {
    const gume = auta.flatMap((a) => a.gume.map((g) => ({ naziv: `${g.dimenzija}, ${a.naziv}`, godina: Number(g.dot) + najviseGodina })));
    const buduce = gume.filter((g) => g.godina > new Date().getFullYear());
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([kalendar(t, buduce)], { type: 'text/calendar' }));
    link.download = 'rimly-podsjetnik.ics';
    link.click();
  }

  return (
    <section id="garaza" tabIndex={-1} className="kutija garaza" aria-labelledby="garaza-naslov">
      <div className="najnoviji">
        <h2 id="garaza-naslov">{t('Moja garaža')}</h2>
        <button type="button" className="dugme-okvir" onClick={skiniPodsjetnik}><Ikona ime="kalendar" />{t('Podsjetnik u kalendar')}</button>
      </div>
      {auta.length === 0 && <p>{t('Dodaj svoja auta i gume koje imaš. Vidjet ćeš jesu li gume još za cestu i koji im oglasi odgovaraju.')}</p>}
      {auta.map((auto) => <RedAuta key={auto.id} auto={auto} />)}
      <details key={auta.length} open={auta.length === 0}>
        <summary>{t('Dodaj auto')}</summary>
        <NovoAuto />
      </details>
    </section>
  );
}

function RedAuta({ auto }: { auto: Auto }) {
  const t = useT();
  const { osvjezi } = usePodaci();
  const model = modeli.find((m) => m.naziv === auto.naziv);
  const oglasi = oglasiZaAuto(auto);
  const red = useRef<HTMLElement>(null); // poslije dodavanja i brisanja fokus se vrati na ovo auto

  async function obrisi() {
    if (!confirm(t('Obrisati {} i sve njegove gume?', auto.naziv))) return;
    await posalji('DELETE', `/auta/${auto.id}`);
    await osvjezi();
    document.getElementById('garaza')?.focus();
  }

  async function obrisiSet(id: number) {
    await posalji('DELETE', `/auta/${auto.id}/gume/${id}`);
    await osvjezi();
    red.current?.focus({ preventScroll: true });
  }

  return (
    <article ref={red} tabIndex={-1} className="auto" aria-label={auto.naziv}>
      <div>
        <h3>{auto.naziv}</h3>
        {auto.godina && <p>{t('Godište {}', auto.godina)}</p>}
        {model && <p className="sitno">{t('Fabrički: {}. Felge {}.', model.dimenzije.join(', '), model.raspon)} {model.napomena && t(model.napomena)}</p>}
        <div className="red">
          {oglasi && <Link to={oglasi} className="dugme-okvir">{t('Oglasi za ovaj auto')}</Link>}
          <button type="button" className="obrisi" onClick={obrisi}>{t('Obriši auto')}</button>
        </div>
      </div>

      <div>
        {auto.gume.length > 0 && (
          <ul className="setovi">
            {auto.gume.map((g) => (
              <li key={g.id}>
                <strong>{g.dimenzija}</strong>
                <span>
                  {t(g.sezona)}, {t('DOT {}', g.dot)}, {t('{} mm', Number(g.sara))}
                  {ocijeniGumu(g) === 'Nije za cestu' && <> <Link to={`/pokloni?dimenzija=${encodeURIComponent(g.dimenzija)}`}>{t('Pokloni')}</Link></>}
                </span>
                <OcjenaGume osobine={g} />
                <button type="button" className="obrisi" aria-label={t('Obriši gume {}', g.dimenzija)} onClick={() => obrisiSet(g.id)}>×</button>
              </li>
            ))}
          </ul>
        )}
        <details key={auto.gume.length} open={auto.gume.length === 0}>
          <summary>{t('Dodaj gume')}</summary>
          <NoveGume auto={auto} dimenzije={model?.dimenzije ?? []} dodano={() => red.current?.focus()} />
        </details>
      </div>
    </article>
  );
}

function NovoAuto() {
  const t = useT();
  const { osvjezi } = usePodaci();
  const [proizvodjac, setProizvodjac] = useState('');
  const [model, setModel] = useState('');
  const [greska, naSlanje, ceka] = useSlanje((forma) => posalji('POST', '/auta', { naziv: `${proizvodjac.trim()} ${model.trim()}`, godina: forma.get('godina') }), async () => {
    await osvjezi();
    document.getElementById('garaza')?.focus({ preventScroll: true });
  });

  return (
    <form onSubmit={naSlanje} className="korak">
      <div className="polja">
        <Padajuci naziv={t('Proizvođač vozila')} opcije={proizvodjaci} vrijednost={proizvodjac} promjena={(novi) => { setProizvodjac(novi); setModel(''); }} primjer={t('Izaberi ili upiši')} />
        <Padajuci naziv={t('Model')} opcije={modeliZa(proizvodjac)} vrijednost={model} promjena={setModel} primjer={t(proizvodjac ? 'Izaberi ili upiši' : 'Prvo proizvođač')} disabled={!proizvodjac.trim()} />
        <label className="polje">{t('Godište')}<input name="godina" type="number" min="1950" max={new Date().getFullYear() + 1} placeholder={t('npr. {}', '2016')} /></label>
      </div>
      <p className="sitno">{t('Ako tvog vozila nema na listi, samo ga upiši.')}</p>
      <div className="forma-dno">
        <span role="status">{t(greska)}</span>
        <button className="dugme" disabled={ceka}>{t('Dodaj auto')}</button>
      </div>
    </form>
  );
}

function NoveGume({ auto, dimenzije, dodano }: { auto: Auto; dimenzije: string[]; dodano: () => void }) {
  const t = useT();
  const { osvjezi } = usePodaci();
  const [greska, naSlanje, ceka] = useSlanje((forma) => posalji('POST', `/auta/${auto.id}/gume`, Object.fromEntries(forma)), async () => {
    await osvjezi();
    dodano();
  });
  const [dimenzija, setDimenzija] = useState('');
  const upisano = useLocation().state; // iz provjere na pocetnoj: DOT, sara i sezona

  return (
    <form onSubmit={naSlanje} className="korak">
      {dimenzije.length > 0 && (
        <div className="red">
          {dimenzije.map((d) => <button key={d} type="button" className="pilula" aria-pressed={d === dimenzija} onClick={() => setDimenzija(d)}>{d}</button>)}
        </div>
      )}
      <div className="polja">
        <label className="polje">{t('Dimenzija')}<input name="dimenzija" value={dimenzija} onChange={(e) => setDimenzija(e.target.value)} maxLength={20} placeholder={t('npr. {}', '205/55 R16')} required /></label>
        <label className="polje">{t('Godina iz DOT-a')}<input name="dot" type="number" min="1980" max={new Date().getFullYear()} defaultValue={upisano?.dot} placeholder={t('npr. {}', '2023')} required /></label>
        <label className="polje">{t('Dubina šare (mm)')}<input name="sara" type="number" min="0" max="20" step="any" defaultValue={upisano?.sara} placeholder={t('npr. {}', 6)} required /></label>
      </div>
      <p className="sitno">{t('DOT su zadnja četiri broja na boku gume. 2323 je 23. sedmica 2023, pa upiši 2023.')} <Link to="/pomoc#oznaka">{t('Pogledaj na slici')}</Link></p>
      <Izbor naziv={t('Sezona')} ime="sezona" izabrano={upisano?.sezona} opcije={{ Zimske: t('Zimske'), Ljetne: t('Ljetne'), Cjelogodišnje: t('Cjelogodišnje') }} />
      <div className="forma-dno">
        <span role="status">{t(greska)}</span>
        <button className="dugme" disabled={ceka}>{t('Dodaj gume')}</button>
      </div>
    </form>
  );
}
