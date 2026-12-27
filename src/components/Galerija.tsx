import { useT } from './Jezik';

// Na mobitelu se slike listaju prstom, a klik otvara sliku u punoj velicini
export default function Galerija({ slike, naslov }: { slike: string[]; naslov: string }) {
  const t = useT();

  return (
    <div className="galerija">
      {slike.map((slika, i) => (
        <a key={slika} href={slika} target="_blank">
          <img src={slika} alt={t('{}, slika {}', naslov, i + 1)} />
        </a>
      ))}
    </div>
  );
}
