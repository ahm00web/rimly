import { useT } from './Jezik';

// Guma koja se crta prema onome sto korisnik upise: DOT se pojavi na boku, a sara je visoka koliko je stvarno ima.
// Ocjena ("children") stoji u sredini, tamo gdje je inace felga.
export default function CrtezGume({ dot, sara, ocjena, children }: { dot: string; sara: string; ocjena: string; children: React.ReactNode }) {
  const t = useT();
  const visina = 3 + Number(sara) * 2.4; // debljina sare na crtezu
  const poluprecnik = 226 + visina / 2;

  return (
    <div className="crtez-gume" data-ocjena={ocjena}>
      <svg viewBox="0 0 520 520" role="img" aria-label={t('Guma s oznakom DOT {}', dot || '____')}>
        <defs>
          <path id="gore" d="M 72 260 A 188 188 0 0 1 448 260" />
          <path id="dolje" d="M 54 260 A 206 206 0 0 0 466 260" />
        </defs>
        <circle cx="260" cy="260" r={poluprecnik} className="sara-gume" strokeWidth={visina} strokeDasharray="19 6" />
        <circle cx="260" cy="260" r="228" className="bok-gume" />
        <circle cx="260" cy="260" r="216" className="linija-gume" />
        <circle cx="260" cy="260" r="166" className="linija-gume" />
        <text className="natpis-gume"><textPath href="#gore" startOffset="50%" textAnchor="middle">205/55 R16 91H</textPath></text>
        <text className="natpis-gume dot-gume"><textPath href="#dolje" startOffset="50%" textAnchor="middle">DOT {dot.padEnd(4, '_')}</textPath></text>
      </svg>
      <div className="sredina-gume" role="status">{children}</div>
    </div>
  );
}
