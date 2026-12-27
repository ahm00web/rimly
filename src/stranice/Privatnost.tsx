import { useT } from '@/components/Jezik';

const dijelovi = [
  ['Ko smo', 'Rimly je studentski projekat iz BiH. Za sve o svojim podacima javi nam se, kontakt je na stranici Pomoć.'],
  ['Šta upisuješ', 'Za profil trebaju ime, prezime, email, telefon, datum rođenja, grad, korisničko ime i šifra. Napomenu, auta i gume dodaješ ako želiš. Datum rođenja i email drugi korisnici ne vide. Od šifre čuvamo samo otisak, kod po kojem provjerimo da je tačna.'],
  ['Gdje to stoji', 'Profil, garaža i tvoji oglasi su u bazi Rimlyja. Ako označiš "Zapamti me", browser čuva kolačić po kojem te prepoznamo i ne tražimo prijavu. Jezik i sačuvani oglasi ostaju u browseru. Nema reklama ni praćenja.'],
  ['WhatsApp', 'Kad klikneš "Poruka", WhatsApp dobije gotov tekst s nazivom oglasa i tvojim imenom. Prodavač ga vidi tek kad ga pošalješ, a s njim i tvoj broj.'],
  ['Brisanje', 'Podatke mijenjaš i brišeš na stranici profila. Odjava ne briše profil. Jezik i sačuvani oglasi ostaju dok u browseru ne obrišeš podatke ove stranice.'],
  ['Tvoja prava', 'Možeš tražiti uvid, ispravku ili brisanje svojih podataka. Ako misliš da griješimo, podnesi prigovor Agenciji za zaštitu ličnih podataka u BiH (azlp.ba). Važi Zakon o zaštiti ličnih podataka, Službeni glasnik BiH 12/25.'],
];

export default function Privatnost() {
  const t = useT();

  return (
    <main className="sirina stranica">
      <title>{`${t('Privatnost')} | Rimly`}</title>
      <h1>{t('Privatnost')}</h1>
      <dl className="namjene">
        {dijelovi.map(([naslov, tekst]) => <div key={naslov}><dt>{t(naslov)}</dt><dd>{t(tekst)}</dd></div>)}
      </dl>
    </main>
  );
}
