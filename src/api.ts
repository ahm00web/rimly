// Svi zahtjevi prema serveru idu kroz ove dvije funkcije

export async function uzmi<T>(adresa: string): Promise<T> {
  const odgovor = await fetch(`/api${adresa}`);
  if (!odgovor.ok) throw new Error(`${adresa}: ${odgovor.status}`);
  return odgovor.json();
}

// Posalje podatke i vrati gresku sa servera, ili prazan tekst ako je sve proslo.
// Obicna forma ide kao JSON, a forma sa slikama kao FormData.
export async function posalji(metoda: 'POST' | 'PUT' | 'DELETE', adresa: string, podaci: Record<string, unknown> | FormData = {}) {
  const jeForma = podaci instanceof FormData;
  try {
    const odgovor = await fetch(`/api${adresa}`, {
      method: metoda,
      headers: jeForma ? undefined : { 'Content-Type': 'application/json' },
      body: jeForma ? podaci : JSON.stringify(podaci),
    });
    if (odgovor.ok) return '';
    return ((await odgovor.json()).greska as string) || 'Nešto nije u redu. Probaj ponovo.';
  } catch {
    return 'Server ne odgovara. Probaj ponovo.';
  }
}
