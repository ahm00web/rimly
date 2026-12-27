import { useId, useState } from 'react';
import Ikona from './Ikone';
import { useT } from './Jezik';

type Props = { naziv: string; opcije: string[]; vrijednost: string; promjena: (nova: string) => void; primjer: string; disabled?: boolean };

// "Škoda" se nadje i kad se upise "skoda"
const pojednostavi = (tekst: string) => tekst.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Polje s padajucom listom: moze se izabrati ponudjeno, suziti kucanjem ili upisati nesto sto nije na listi
export default function Padajuci({ naziv, opcije, vrijednost, promjena, primjer, disabled }: Props) {
  const t = useT();
  const id = useId();
  const [otvoreno, setOtvoreno] = useState(false);
  const [kuca, setKuca] = useState(false); // dok ne kuca, vidi sve, i kad je vec nesto izabrao
  const [oznacena, setOznacena] = useState(-1); // strelice na tastaturi

  const trazeno = pojednostavi(vrijednost.trim());
  const pocinju = opcije.filter((o) => pojednostavi(o).startsWith(trazeno));
  const sadrze = opcije.filter((o) => !pocinju.includes(o) && pojednostavi(o).includes(trazeno));
  const ponudjeno = kuca ? [...pocinju, ...sadrze] : opcije;

  function otvori() {
    setOtvoreno(true);
    setKuca(false);
    setOznacena(-1);
  }

  function izaberi(opcija: string) {
    promjena(opcija);
    setOtvoreno(false);
  }

  function tipka(e: React.KeyboardEvent) {
    if (e.key === 'Escape') setOtvoreno(false);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!otvoreno) return otvori();
      const nova = Math.max(0, Math.min(ponudjeno.length - 1, oznacena + (e.key === 'ArrowDown' ? 1 : -1)));
      setOznacena(nova);
      document.getElementById(`${id}-${nova}`)?.scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter' && otvoreno && ponudjeno[oznacena]) {
      e.preventDefault(); // da Enter izabere opciju, a ne posalje formu
      izaberi(ponudjeno[oznacena]);
    }
  }

  return (
    <div className="polje padajuci" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOtvoreno(false)}>
      <label htmlFor={id}>{naziv}</label>
      <div className="padajuci-polje">
        <input
          id={id} value={vrijednost} placeholder={primjer} disabled={disabled} maxLength={30} autoComplete="off" required
          role="combobox" aria-expanded={otvoreno} aria-controls={`${id}-lista`} aria-activedescendant={oznacena >= 0 ? `${id}-${oznacena}` : undefined}
          onFocus={otvori} onClick={otvori} onKeyDown={tipka}
          onChange={(e) => { promjena(e.target.value); setOtvoreno(true); setKuca(true); setOznacena(-1); }}
        />
        <Ikona ime="dolje" />
      </div>
      {otvoreno && !disabled && (
        <ul id={`${id}-lista`} role="listbox" aria-label={naziv}>
          {ponudjeno.map((o, i) => (
            // onMouseDown, jer se lista zatvori cim polje izgubi fokus
            <li key={o} id={`${id}-${i}`} role="option" aria-selected={i === oznacena} onMouseDown={(e) => { e.preventDefault(); izaberi(o); }}>{o}</li>
          ))}
          {ponudjeno.length === 0 && <li className="nema">{t(vrijednost ? 'Nema na listi. Ostavi kako si upisao.' : 'Upiši svoje vozilo.')}</li>}
        </ul>
      )}
    </div>
  );
}
