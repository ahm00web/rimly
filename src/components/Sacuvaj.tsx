import { useEffect, useState } from 'react';
import Ikona from './Ikone';
import { useT } from './Jezik';

// Srce na oglasu. Sacuvani oglasi stoje u browseru (localStorage)
export default function Sacuvaj({ id }: { id: number }) {
  const t = useT();
  const kljuc = `oglas-${id}`;
  const [sacuvan, setSacuvan] = useState(false);

  useEffect(() => setSacuvan(localStorage.getItem(kljuc) !== null), [kljuc]);

  function klikni() {
    if (sacuvan) localStorage.removeItem(kljuc);
    else localStorage.setItem(kljuc, 'sacuvan');
    setSacuvan(!sacuvan);
  }

  return (
    <button type="button" className="sacuvaj" title={t('Sačuvaj oglas')} aria-pressed={sacuvan} onClick={klikni}>
      <Ikona ime="srce" />
    </button>
  );
}
