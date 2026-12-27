// Pravila za sigurnost na cesti, sva na jednom mjestu

export const najviseGodina = 5; // nase pravilo, Michelin i Continental dozvoljavaju do 10
export const istrosenaSara = 1.6; // u mm, na toj visini svaka guma u zljebovima ima TWI oznake istrosenosti (UN pravilnik 30)
export const novaSara: Record<string, number> = { Zimske: 8, Cjelogodišnje: 8, Ljetne: 7 }; // u mm, koliko sare ima nova guma
export const najmanjeSare: Record<string, number> = { Zimske: 6, Cjelogodišnje: 6, Ljetne: 4 }; // u mm, do ove sare se smije voziti. Nase pravilo, ADAC preporucuje 4, 4 i 3

// Zimska oprema je obavezna od 1. novembra do 1. aprila (Sluzbeni glasnik BiH 83/20, clan 3)
export function jeZima() {
  const mjesec = new Date().getMonth() + 1; // januar je 0
  return mjesec >= 11 || mjesec <= 3;
}

// Zimi ljetna guma smije na cestu samo uz lance u autu
export function trebaLance(sezona?: string) {
  return sezona === 'Ljetne' && jeZima();
}

export type Osobine = { dot?: string; sara?: string; sezona?: string; razlog?: string };

// Ocjena gume. Ista je na kartici, na oglasu, u filteru i na /provjera, a po njoj i server odlucuje smije li se guma prodati.
export function ocijeniGumu({ dot, sara, sezona, razlog }: Osobine) {
  const starost = new Date().getFullYear() - Number(dot);

  if (razlog) return 'Nije za cestu'; // vlasnik je na /pokloni rekao zasto vise nije za cestu
  if (dot && starost > najviseGodina) return 'Nije za cestu';
  if (sara && Number(sara) < najmanjeSare[sezona ?? '']) return 'Nije za cestu';

  if (!dot || !sara) return 'Uz upozorenje'; // ne znamo dovoljno o njoj
  if (trebaLance(sezona)) return 'Uz upozorenje';

  return 'Ispravna';
}
