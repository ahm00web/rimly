import Ikona from './Ikone';

// Krug s prvim slovom imena ili s tockom. Dok niko nije prijavljen, u krugu je ikona osobe.
export default function Avatar({ ime, izgled = '' }: { ime?: string; izgled?: string }) {
  let sadrzaj: React.ReactNode = <Ikona ime="osoba" />;
  if (ime) sadrzaj = [...ime][0].toUpperCase();
  if (izgled === 'felga') sadrzaj = <img src="/slike/tocak.webp" alt="" width={192} height={192} />;

  return <span className={`avatar ${izgled}`} aria-hidden="true">{sadrzaj}</span>;
}
