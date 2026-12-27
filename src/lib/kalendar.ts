// Podsjetnici za kalendar (.ics): zimska i ljetna oprema, i gume koje pune 5 godina.
// U listi stare je godina ona u kojoj guma puni 5, a ne godina proizvodnje.
type Prevod = (tekst: string, ...vrijednosti: string[]) => string;

export function kalendar(t: Prevod, stare: { naziv: string; godina: number }[] = []) {
  // kosa crta, tacka-zarez, zarez i novi red imaju posebno znacenje u .ics
  const cisto = (tekst: string) => tekst.replace(/[\\;,]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');
  const sada = new Date().toISOString().replace(/[-:]|\.\d+/g, '');

  // isti UID znaci da ponovno dodavanje ne pravi duplikat
  const dogadjaj = (uid: string, datum: string, naslov: string, ...ponavljanje: string[]) => [
    'BEGIN:VEVENT', `UID:${cisto(uid)}@rimly`, `DTSTAMP:${sada}`,
    `DTSTART;VALUE=DATE:${datum}`, ...ponavljanje,
    `SUMMARY:${cisto(naslov)}`, 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${cisto(naslov)}`,
    'TRIGGER:-P13DT15H', // 14 dana ranije u 9 ujutro
    'END:VALARM', 'END:VEVENT',
  ];

  const redovi = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rimly//Podsjetnik//BS',
    ...dogadjaj('zima', '20271101', t('Zimska oprema je obavezna'), 'RRULE:FREQ=YEARLY'),
    ...dogadjaj('ljeto', '20270401', t('Možeš nazad na ljetne gume'), 'RRULE:FREQ=YEARLY'),
    ...stare.flatMap((g, i) =>
      dogadjaj(`guma-${g.godina}-${g.naziv}-${i}`, `${g.godina}0101`, t('Guma {} puni 5 godina', g.naziv))),
    'END:VCALENDAR',
  ];
  // dug red se lomi, nastavak pocinje razmakom (36 znakova stane u 75 bajtova, osim niza emojija)
  return redovi.map((red) => red.replace(/.{36}(?=.)/gu, '$&\r\n ')).join('\r\n') + '\r\n';
}
