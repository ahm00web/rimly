import Ikona from '@/components/Ikone';
import { useT } from '@/components/Jezik';
import { kontakti } from '@/lib/oglasi';
import { najmanjeSare, najviseGodina } from '@/lib/sigurnost';

const oznaka = [
  ['205', 'širina gume u milimetrima'],
  ['55', 'visina boka je 55% širine'],
  ['R16', 'promjer felge u inčima'],
  ['91', 'nosi 615 kg po gumi'],
  ['H', 'najveća brzina, 210 km/h'],
  ['DOT 2323', 'napravljena u 23. sedmici 2023.'],
];

export default function Pomoc() {
  const t = useT();

  const kupovina = [
    t('Pogledaj robu uživo prije nego što platiš.'),
    t('Ne uzimaj gume starije od {} godina, ni sa pukotinama na boku.', najviseGodina),
    t('Zimske gume trebaju bar {} mm šare, a ljetne {} mm.', najmanjeSare.Zimske, najmanjeSare.Ljetne),
    t('Kod felgi provjeri raspon šarafa i da li je felga kriva ili varena.'),
    t('Ne plaćaj unaprijed nekome koga ne poznaješ.'),
  ];

  const pravila = [
    t('Oglas je za felge, gume ili ratkape.'),
    t('Slike su tvoje i pokazuju baš ono što prodaješ.'),
    t('Stanje, dimenziju i DOT upiši tačno.'),
    t('Gume starije od {} godina, zimske ispod {} mm i ljetne ispod {} mm šare mogu se samo pokloniti.', najviseGodina, najmanjeSare.Zimske, najmanjeSare.Ljetne),
    t('Rimly ne učestvuje u kupovini, dogovaraju se kupac i prodavač.'),
  ];

  return (
    <main className="pomoc">
      <title>{`${t('Pomoć')} | Rimly`}</title>
      <section id="oznaka" className="pomoc-vrh">
        <div className="sirina">
          <h1>{t('Pomoć')}</h1>
          <p>{t('Sve piše na boku gume.')}</p>
        </div>
        <img src="/slike/oznaka.webp" alt={t('Bok gume s oznakom 205/55 R16 91H i DOT 2323')} width={2200} height={825} />
        <dl className="sirina">
          {oznaka.map(([broj, znaci]) => <div key={broj}><dt>{broj}</dt><dd>{t(znaci)}</dd></div>)}
        </dl>
      </section>

      <div className="bijela-traka">
        <div className="sirina dvije-kolone">
          <section id="kupovina">
            <h2>{t('Sigurna kupovina')}</h2>
            <ul>{kupovina.map((tekst) => <li key={tekst}><Ikona ime="kvacica" />{tekst}</li>)}</ul>
          </section>
          <section id="pravila">
            <h2>{t('Pravila korištenja')}</h2>
            <ul>{pravila.map((tekst) => <li key={tekst}><Ikona ime="kvacica" />{tekst}</li>)}</ul>
          </section>
        </div>
      </div>

      <section id="kontakt" className="sirina dvije-kolone">
        <div>
          <h2>{t('Kontakt')}</h2>
          <p>{t('Rimly je studentski projekat, a neki oglasi su primjeri. Zovi ili piši, svejedno kome.')}</p>
        </div>
        {kontakti.map((k) => (
          <div key={k.ime} className="osoba">
            <strong>{k.ime}</strong>
            <a href={`tel:+${k.telefon}`} className="broj">{k.broj}</a>
            <a href={`mailto:${k.email}`}>{k.email}</a>
            <div className="red">
              <a href={`tel:+${k.telefon}`} className="dugme">{t('Pozovi')}</a>
              <a href={`https://wa.me/${k.telefon}`} className="dugme-okvir">WhatsApp</a>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
