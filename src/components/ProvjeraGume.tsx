import { najmanjeSare, najviseGodina, trebaLance } from '@/lib/sigurnost';
import { useT } from './Jezik';
import OcjenaGume from './OcjenaGume';

function Red({ naziv, tekst, uRedu }: { naziv: string; tekst: string; uRedu: boolean }) {
  const t = useT();

  return (
    <li>
      <strong>{naziv}</strong>
      <span>{tekst}</span>
      <span className={uRedu ? 'oznaka' : 'oznaka pazi'}>{t(uRedu ? 'u redu' : 'pazi')}</span>
    </li>
  );
}

// Tri razloga iza ocjene: starost, sara i sezona
export function RazloziOcjene({ osobine }: { osobine: Record<string, string> }) {
  const t = useT();
  const { dot, sara, sezona } = osobine;
  const starost = new Date().getFullYear() - Number(dot);
  const najmanje = najmanjeSare[sezona];
  const lance = trebaLance(sezona);

  return (
    <ul className="razlozi">
      {dot ? (
        <Red naziv={t('Starost')} tekst={t('{} god. (najviše {})', starost, najviseGodina)} uRedu={starost <= najviseGodina} />
      ) : (
        <Red naziv={t('Starost')} tekst={t('Bez DOT-a se ne zna koliko je stara.')} uRedu={false} />
      )}
      <Red naziv={t('Šara')} tekst={t('{} mm (najmanje {})', sara, najmanje)} uRedu={Number(sara) >= najmanje} />
      <Red naziv={t('Sezona')} tekst={t(lance ? 'Ljetne. Do 1. aprila samo uz 4 mm šare i lance u autu.' : sezona)} uRedu={!lance} />
    </ul>
  );
}

// Crna kutija s ocjenom i razlozima, stoji na oglasu. "children" je ono sto ide na dno.
export default function ProvjeraGume({ osobine, children }: { osobine: Record<string, string>; children: React.ReactNode }) {
  const t = useT();

  return (
    <section className="provjera" aria-label={t('Provjera gume')}>
      <h2><OcjenaGume osobine={osobine} /></h2>
      <RazloziOcjene osobine={osobine} />
      {children}
    </section>
  );
}
