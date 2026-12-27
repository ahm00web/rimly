import { useState } from 'react';
import Ikona from './Ikone';
import { useT } from './Jezik';

export type Slika = { fajl: File; adresa: string }; // fajl ide na server, a adresa sluzi za pregled dok je stranica otvorena
type Props = { opis: string; vise?: boolean; promjena: (slike: Slika[]) => void };

// Polje za slike i male slike ispod njega. Pravo polje je providno i lezi preko cijelog okvira, pa radi i klik i prevlacenje.
export default function IzborSlika({ opis, vise, promjena }: Props) {
  const t = useT();
  const [slike, setSlike] = useState<Slika[]>([]);

  function sacuvaj(nove: Slika[]) {
    setSlike(nove);
    promjena(nove);
  }

  function dodaj(e: React.ChangeEvent<HTMLInputElement>) {
    const nove = Array.from(e.target.files ?? []).map((fajl) => ({ fajl, adresa: URL.createObjectURL(fajl) }));
    if (nove.length > 0) sacuvaj(vise ? [...slike, ...nove].slice(0, 8) : nove);
  }

  return (
    <>
      <label className="izbor-slika">
        <Ikona ime="slika" />
        <strong>{t(vise ? 'Dodaj slike' : 'Dodaj sliku')}</strong>
        <span className="sitno">{opis}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple={vise} onChange={dodaj} />
      </label>
      {slike.length > 0 && (
        <div className="odabrane">
          {slike.map((slika, i) => (
            <div key={slika.adresa}>
              <img src={slika.adresa} alt={t('Slika {}', i + 1)} />
              <button type="button" aria-label={t('Ukloni sliku {}', i + 1)} onClick={() => sacuvaj(slike.filter((s) => s !== slika))}>×</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
